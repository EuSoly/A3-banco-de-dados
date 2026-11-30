-- =========================================================
-- Projeto A3 — Banco de Dados — "Montagem de PC"
-- DML (Data Manipulation Language) — carga inicial
-- Rode DEPOIS de schema.sql, em um banco limpo.
-- Snapshot reproduzível do estado do banco.
-- =========================================================

-- ---- Tabelas independentes (sem FK) ----

-- 9 categorias de componentes
INSERT INTO tb_categoria (nome) VALUES
 ('Processador'), ('Placa Mãe'), ('Memória RAM'), ('Placa de Vídeo'),
 ('Armazenamento'), ('Fonte'), ('Gabinete'), ('Cooler'), ('Fans');

-- Marcas (componentes internos + alguns periféricos)
INSERT INTO tb_marca (nome) VALUES
 ('Kingston'), ('Corsair'), ('XPG'), ('AMD'), ('NVIDIA'), ('Gigabyte'),
 ('Cooler Master'), ('Redragon'), ('Aula'), ('Logitech'), ('SteelSeries'),
 ('Mchose'), ('Attack Shark'), ('Glorious');

-- Loja (fonte do scraping)
INSERT INTO tb_loja (nome, url) VALUES
 ('Kabum', 'https://www.kabum.com.br/');

-- Plataformas (socket + tipo de RAM) — base do teste de compatibilidade
INSERT INTO tb_plataforma (nome, socket, tipo_ram) VALUES
 ('AMD AM4',        'AM4',     'DDR4'),
 ('AMD AM5',        'AM5',     'DDR5'),
 ('Intel LGA 1700', 'LGA1700', 'DDR5'),
 ('Intel LGA 1851', 'LGA1851', 'DDR5'),
 ('Intel LGA 1151', 'LGA1151', 'DDR4');

-- ---- Produtos + especialização (1–1) ----
-- Observação: a RAM real virá do scraping (origem='scraping'); aqui é tudo fictício.

-- Placa de vídeo (GPU)
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Placa de Vídeo NVIDIA RTX 4060', 2659.99,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Placa de Vídeo'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='NVIDIA'));
INSERT INTO tb_placa_de_video (id_produto, vram_gb, tdp_watts)
VALUES ((SELECT id_produto FROM tb_produto WHERE nome='Placa de Vídeo NVIDIA RTX 4060'), 8, 115);

-- Processadores (CPU)
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Processador AMD Ryzen 5 5600', 899.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Processador'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='AMD'));
INSERT INTO tb_processador (id_produto, socket, nucleos, clock_ghz)
VALUES ((SELECT id_produto FROM tb_produto WHERE nome='Processador AMD Ryzen 5 5600'), 'AM4', 6, 3.50);

INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Processador AMD Ryzen 7 7700', 1599.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Processador'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='AMD'));
INSERT INTO tb_processador (id_produto, socket, nucleos, clock_ghz)
VALUES ((SELECT id_produto FROM tb_produto WHERE nome='Processador AMD Ryzen 7 7700'), 'AM5', 8, 3.80);

-- Placas-mãe (categoria genérica, sem tabela de specs própria)
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Placa Mãe Gigabyte B650M AM5', 1199.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Placa Mãe'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='Gigabyte'));
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Placa Mãe Gigabyte B550M AM4', 749.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Placa Mãe'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='Gigabyte'));

-- Memórias RAM (fictícias; a real vem do scraping)
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 429.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Memória RAM'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='Corsair'));
INSERT INTO tb_memoria_ram (id_produto, capacidade_gb, frequencia_mhz, tipo_ddr, para_notebook)
VALUES ((SELECT id_produto FROM tb_produto WHERE nome='Memória RAM Corsair Vengeance 16GB DDR5 5600MHz'),
        16, 5600, 'DDR5', false);

INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
VALUES ('Memória RAM Kingston Fury 16GB DDR4 3200MHz', 279.90,
        (SELECT id_categoria FROM tb_categoria WHERE nome='Memória RAM'),
        (SELECT id_marca     FROM tb_marca     WHERE nome='Kingston'));
INSERT INTO tb_memoria_ram (id_produto, capacidade_gb, frequencia_mhz, tipo_ddr, para_notebook)
VALUES ((SELECT id_produto FROM tb_produto WHERE nome='Memória RAM Kingston Fury 16GB DDR4 3200MHz'),
        16, 3200, 'DDR4', false);

-- ---- Compatibilidade (N–N): peças AM4 e AM5 ----
INSERT INTO tb_compatibilidade (id_produto, id_plataforma)
SELECT p.id_produto, pl.id_plataforma
FROM (VALUES
  ('Processador AMD Ryzen 5 5600',                 'AM4'),
  ('Placa Mãe Gigabyte B550M AM4',                 'AM4'),
  ('Memória RAM Kingston Fury 16GB DDR4 3200MHz',  'AM4'),
  ('Processador AMD Ryzen 7 7700',                 'AM5'),
  ('Placa Mãe Gigabyte B650M AM5',                 'AM5'),
  ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz','AM5')
) AS dados(produto, socket)
JOIN tb_produto    p  ON p.nome   = dados.produto
JOIN tb_plataforma pl ON pl.socket = dados.socket;

-- ---- Usuários → Build → Itens (cadeia N–N) ----
INSERT INTO tb_usuario (nome, email) VALUES
 ('Elizeu Walczuk Ruthes', 'elizeu.w.ruthes@gmail.com'),
 ('Bernardo Miguel Hoy da Silveira', 'bernardomhoy@gmail.com');

INSERT INTO tb_build (nome, id_usuario)
VALUES ('PC Gamer 2000',
        (SELECT id_usuario FROM tb_usuario WHERE email='elizeu.w.ruthes@gmail.com'));

INSERT INTO tb_item_build (id_build, id_produto, quantidade) VALUES
  ((SELECT id_build   FROM tb_build   WHERE nome='PC Gamer 2000'),
   (SELECT id_produto FROM tb_produto WHERE nome='Placa de Vídeo NVIDIA RTX 4060'), 1),
  ((SELECT id_build   FROM tb_build   WHERE nome='PC Gamer 2000'),
   (SELECT id_produto FROM tb_produto WHERE nome='Processador AMD Ryzen 5 5600'), 1);

-- ---- Histórico de preços (tb_coleta) ----
-- Snapshots fictícios para demonstrar o histórico. A RAM real vem do scraping.
INSERT INTO tb_coleta (id_produto, id_loja, preco, coletado_em) VALUES
  ((SELECT id_produto FROM tb_produto WHERE nome='Placa de Vídeo NVIDIA RTX 4060'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 2799.00, now() - interval '90 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Placa de Vídeo NVIDIA RTX 4060'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 2699.00, now() - interval '45 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Placa de Vídeo NVIDIA RTX 4060'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 2659.99, now() - interval '2 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Processador AMD Ryzen 5 5600'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 999.00, now() - interval '60 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Processador AMD Ryzen 5 5600'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 899.90, now() - interval '5 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Memória RAM Corsair Vengeance 16GB DDR5 5600MHz'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 459.00, now() - interval '30 days'),
  ((SELECT id_produto FROM tb_produto WHERE nome='Memória RAM Corsair Vengeance 16GB DDR5 5600MHz'),
   (SELECT id_loja FROM tb_loja WHERE nome='Kabum'), 429.90, now() - interval '1 days');

-- ---- Demonstração de UPDATE / DELETE (exigido no PDF) ----
-- UPDATE tb_produto SET preco = 849.90 WHERE nome = 'Processador AMD Ryzen 5 5600';
-- DELETE FROM tb_produto WHERE id_produto = 999;  -- (comentado p/ não apagar dado)
