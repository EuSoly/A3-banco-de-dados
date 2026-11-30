-- =========================================================
-- Projeto A3 — Banco de Dados — "Montagem de PC"
-- DML (Data Manipulation Language) — carga inicial de homologação
-- Rode DEPOIS de schema.sql, em um banco limpo.
-- Todos os dados são fictícios (origem = 'ficticio').
-- =========================================================

-- ---------------------------------------------------------
-- 1. Tabelas independentes (sem chave estrangeira)
-- ---------------------------------------------------------

-- 9 categorias de componentes
INSERT INTO tb_categoria (nome) VALUES
 ('Processador'), ('Placa Mãe'), ('Memória RAM'), ('Placa de Vídeo'),
 ('Armazenamento'), ('Fonte'), ('Gabinete'), ('Cooler'), ('Fans');

-- Marcas
INSERT INTO tb_marca (nome) VALUES
 ('Kingston'), ('Corsair'), ('XPG'), ('AMD'), ('NVIDIA'), ('Gigabyte'),
 ('Cooler Master'), ('Intel'), ('ASUS'), ('Samsung'), ('C3Tech'), ('MSI'),
 ('Rise Mode'), ('Lian Li'), ('Redragon'), ('Logitech');

-- Loja (fonte dos preços)
INSERT INTO tb_loja (nome, url) VALUES
 ('Kabum',   'https://www.kabum.com.br/'),
 ('Pichau',  'https://www.pichau.com.br/'),
 ('Terabyte','https://www.terabyteshop.com.br/');

-- Plataformas (socket + tipo de RAM) — base da compatibilidade
INSERT INTO tb_plataforma (nome, socket, tipo_ram) VALUES
 ('AMD AM4',        'AM4',     'DDR4'),
 ('AMD AM5',        'AM5',     'DDR5'),
 ('Intel LGA 1700', 'LGA1700', 'DDR5'),
 ('Intel LGA 1851', 'LGA1851', 'DDR5'),
 ('Intel LGA 1151', 'LGA1151', 'DDR4');

-- Usuários
INSERT INTO tb_usuario (nome, email) VALUES
 ('Ana Souza',   'ana@exemplo.com'),
 ('Bruno Lima',  'bruno@exemplo.com'),
 ('Carla Mendes','carla@exemplo.com');

-- ---------------------------------------------------------
-- 2. Produtos
-- Cada linha do VALUES traz o NOME da categoria e da marca.
-- O JOIN troca esses nomes pelos ids (chaves estrangeiras).
-- ---------------------------------------------------------
INSERT INTO tb_produto (nome, preco, id_categoria, id_marca)
SELECT v.nome, v.preco, c.id_categoria, m.id_marca
FROM (VALUES
  ('Processador AMD Ryzen 5 5600',                    899.90, 'Processador',    'AMD'),
  ('Processador AMD Ryzen 7 7700',                   1599.90, 'Processador',    'AMD'),
  ('Processador Intel Core i5-12400F',                999.90, 'Processador',    'Intel'),
  ('Placa Mãe Gigabyte B550M AM4',                    749.90, 'Placa Mãe',      'Gigabyte'),
  ('Placa Mãe Gigabyte B650M AM5',                   1199.90, 'Placa Mãe',      'Gigabyte'),
  ('Placa Mãe ASUS Prime B760M-A',                    899.90, 'Placa Mãe',      'ASUS'),
  ('Memória RAM Kingston Fury 16GB DDR4 3200MHz',     279.90, 'Memória RAM',    'Kingston'),
  ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 429.90, 'Memória RAM',    'Corsair'),
  ('Memória RAM XPG Lancer 32GB DDR5 6000MHz',        749.90, 'Memória RAM',    'XPG'),
  ('Placa de Vídeo NVIDIA RTX 4060',                 2659.99, 'Placa de Vídeo', 'NVIDIA'),
  ('Placa de Vídeo NVIDIA RTX 4070',                 4299.90, 'Placa de Vídeo', 'NVIDIA'),
  ('Placa de Vídeo AMD Radeon RX 7600',              1899.90, 'Placa de Vídeo', 'AMD'),
  ('SSD Kingston NV2 1TB NVMe',                       399.90, 'Armazenamento',  'Kingston'),
  ('SSD Samsung 990 EVO 1TB NVMe',                    599.90, 'Armazenamento',  'Samsung'),
  ('Fonte C3Tech PS-400 400W',                        199.90, 'Fonte',          'C3Tech'),
  ('Fonte Corsair CV650 650W 80 Plus Bronze',         449.90, 'Fonte',          'Corsair'),
  ('Fonte MSI MAG A750GL 750W 80 Plus Gold',          699.90, 'Fonte',          'MSI'),
  ('Gabinete Rise Mode Galaxy Glass',                 299.90, 'Gabinete',       'Rise Mode'),
  ('Gabinete Lian Li Lancool 216',                    799.90, 'Gabinete',       'Lian Li'),
  ('Cooler Cooler Master Hyper 212',                  199.90, 'Cooler',         'Cooler Master'),
  ('Kit 3 Fans Rise Mode Aura ARGB',                  149.90, 'Fans',           'Rise Mode')
) AS v(nome, preco, categoria, marca)
JOIN tb_categoria c ON c.nome = v.categoria
JOIN tb_marca     m ON m.nome = v.marca;

-- ---------------------------------------------------------
-- 3. Especializações (1–1): dados técnicos de cada tipo de peça
-- O JOIN pelo nome descobre o id_produto gerado pelo SERIAL.
-- ---------------------------------------------------------
INSERT INTO tb_processador (id_produto, socket, nucleos, clock_ghz, tdp_watts)
SELECT p.id_produto, v.socket, v.nucleos, v.clock, v.tdp
FROM (VALUES
  ('Processador AMD Ryzen 5 5600',     'AM4',     6, 3.50, 65),
  ('Processador AMD Ryzen 7 7700',     'AM5',     8, 3.80, 65),
  ('Processador Intel Core i5-12400F', 'LGA1700', 6, 2.50, 65)
) AS v(nome, socket, nucleos, clock, tdp)
JOIN tb_produto p ON p.nome = v.nome;

INSERT INTO tb_memoria_ram (id_produto, capacidade_gb, frequencia_mhz, tipo_ddr)
SELECT p.id_produto, v.capacidade, v.frequencia, v.tipo
FROM (VALUES
  ('Memória RAM Kingston Fury 16GB DDR4 3200MHz',     16, 3200, 'DDR4'),
  ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 16, 5600, 'DDR5'),
  ('Memória RAM XPG Lancer 32GB DDR5 6000MHz',        32, 6000, 'DDR5')
) AS v(nome, capacidade, frequencia, tipo)
JOIN tb_produto p ON p.nome = v.nome;

INSERT INTO tb_placa_de_video (id_produto, vram_gb, tdp_watts)
SELECT p.id_produto, v.vram, v.tdp
FROM (VALUES
  ('Placa de Vídeo NVIDIA RTX 4060',    8, 115),
  ('Placa de Vídeo NVIDIA RTX 4070',   12, 200),
  ('Placa de Vídeo AMD Radeon RX 7600', 8, 165)
) AS v(nome, vram, tdp)
JOIN tb_produto p ON p.nome = v.nome;

INSERT INTO tb_fonte (id_produto, potencia_watts, certificacao)
SELECT p.id_produto, v.potencia, v.certificacao
FROM (VALUES
  ('Fonte C3Tech PS-400 400W',                400, NULL),
  ('Fonte Corsair CV650 650W 80 Plus Bronze', 650, '80 Plus Bronze'),
  ('Fonte MSI MAG A750GL 750W 80 Plus Gold',  750, '80 Plus Gold')
) AS v(nome, potencia, certificacao)
JOIN tb_produto p ON p.nome = v.nome;

-- ---------------------------------------------------------
-- 4. Compatibilidade (N–N produto x plataforma)
-- ---------------------------------------------------------
-- Processadores: compatíveis com a plataforma de mesmo socket.
INSERT INTO tb_compatibilidade (id_produto, id_plataforma)
SELECT pr.id_produto, pl.id_plataforma
FROM tb_processador pr
JOIN tb_plataforma pl ON pl.socket = pr.socket;

-- Placas-mãe: cada uma pertence a uma plataforma.
INSERT INTO tb_compatibilidade (id_produto, id_plataforma)
SELECT p.id_produto, pl.id_plataforma
FROM (VALUES
  ('Placa Mãe Gigabyte B550M AM4', 'AM4'),
  ('Placa Mãe Gigabyte B650M AM5', 'AM5'),
  ('Placa Mãe ASUS Prime B760M-A', 'LGA1700')
) AS v(nome, socket)
JOIN tb_produto    p  ON p.nome = v.nome
JOIN tb_plataforma pl ON pl.socket = v.socket;

-- Memórias: compatíveis com toda plataforma que usa o mesmo tipo de RAM.
INSERT INTO tb_compatibilidade (id_produto, id_plataforma)
SELECT mr.id_produto, pl.id_plataforma
FROM tb_memoria_ram mr
JOIN tb_plataforma pl ON pl.tipo_ram = mr.tipo_ddr;

-- ---------------------------------------------------------
-- 5. Histórico de preços (coletas)
-- ---------------------------------------------------------
INSERT INTO tb_coleta (id_produto, id_loja, preco, coletado_em)
SELECT p.id_produto, l.id_loja, v.preco, now() - (v.dias || ' days')::INTERVAL
FROM (VALUES
  ('Processador AMD Ryzen 5 5600',   'Kabum',    949.90, 60),
  ('Processador AMD Ryzen 5 5600',   'Kabum',    919.90, 30),
  ('Processador AMD Ryzen 5 5600',   'Pichau',   899.90,  5),
  ('Placa de Vídeo NVIDIA RTX 4060', 'Kabum',   2899.90, 45),
  ('Placa de Vídeo NVIDIA RTX 4060', 'Terabyte',2749.90, 20),
  ('Placa de Vídeo NVIDIA RTX 4060', 'Kabum',   2659.99,  2),
  ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 'Kabum',  469.90, 40),
  ('Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 'Pichau', 429.90,  3)
) AS v(nome, loja, preco, dias)
JOIN tb_produto p ON p.nome = v.nome
JOIN tb_loja    l ON l.nome = v.loja;

-- ---------------------------------------------------------
-- 6. Builds e itens das builds (N–N build x produto)
-- ---------------------------------------------------------
INSERT INTO tb_build (nome, id_usuario, criado_em)
SELECT v.build, u.id_usuario, v.criado_em::TIMESTAMP
FROM (VALUES
  ('PC Gamer custo-benefício', 'ana@exemplo.com',   '2026-10-05 14:30'),
  ('Workstation AM5',          'bruno@exemplo.com', '2026-11-02 09:15'),
  ('Build com erro de memória','carla@exemplo.com', '2026-11-20 19:40')
) AS v(build, email, criado_em)
JOIN tb_usuario u ON u.email = v.email;

INSERT INTO tb_item_build (id_build, id_produto, quantidade)
SELECT b.id_build, p.id_produto, v.quantidade
FROM (VALUES
  ('PC Gamer custo-benefício', 'Processador AMD Ryzen 5 5600',                    1),
  ('PC Gamer custo-benefício', 'Placa Mãe Gigabyte B550M AM4',                    1),
  ('PC Gamer custo-benefício', 'Memória RAM Kingston Fury 16GB DDR4 3200MHz',     2),
  ('PC Gamer custo-benefício', 'Placa de Vídeo NVIDIA RTX 4060',                  1),
  ('PC Gamer custo-benefício', 'SSD Kingston NV2 1TB NVMe',                       1),
  ('PC Gamer custo-benefício', 'Fonte Corsair CV650 650W 80 Plus Bronze',         1),
  ('PC Gamer custo-benefício', 'Gabinete Rise Mode Galaxy Glass',                 1),
  ('Workstation AM5',          'Processador AMD Ryzen 7 7700',                    1),
  ('Workstation AM5',          'Placa Mãe Gigabyte B650M AM5',                    1),
  ('Workstation AM5',          'Memória RAM XPG Lancer 32GB DDR5 6000MHz',        2),
  ('Workstation AM5',          'Placa de Vídeo NVIDIA RTX 4070',                  1),
  ('Workstation AM5',          'SSD Samsung 990 EVO 1TB NVMe',                    1),
  ('Workstation AM5',          'Fonte MSI MAG A750GL 750W 80 Plus Gold',          1),
  ('Workstation AM5',          'Gabinete Lian Li Lancool 216',                    1),
  ('Build com erro de memória','Processador AMD Ryzen 5 5600',                    1),
  ('Build com erro de memória','Placa Mãe Gigabyte B550M AM4',                    1),
  ('Build com erro de memória','Memória RAM Corsair Vengeance 16GB DDR5 5600MHz', 1)
) AS v(build, produto, quantidade)
JOIN tb_build   b ON b.nome = v.build
JOIN tb_produto p ON p.nome = v.produto;

-- ---------------------------------------------------------
-- 7. UPDATE e DELETE
-- ---------------------------------------------------------

-- UPDATE: o Ryzen 5 5600 baixou de preço.
UPDATE tb_produto
SET preco = 849.90
WHERE nome = 'Processador AMD Ryzen 5 5600';

-- UPDATE: a fonte de 400W saiu de linha. Em vez de apagar
-- (ela pode estar em builds antigas), desativamos o produto.
UPDATE tb_produto
SET ativo = false
WHERE nome = 'Fonte C3Tech PS-400 400W';

-- DELETE: cria uma build de teste e depois apaga.
-- Os itens dela somem junto por causa do ON DELETE CASCADE.
INSERT INTO tb_build (nome, id_usuario)
SELECT 'Build de teste (será apagada)', id_usuario
FROM tb_usuario WHERE email = 'ana@exemplo.com';

INSERT INTO tb_item_build (id_build, id_produto)
SELECT b.id_build, p.id_produto
FROM tb_build b, tb_produto p
WHERE b.nome = 'Build de teste (será apagada)'
  AND p.nome = 'SSD Kingston NV2 1TB NVMe';

DELETE FROM tb_build
WHERE nome = 'Build de teste (será apagada)';

-- DELETE: remove coletas de preço com mais de 1 ano.
DELETE FROM tb_coleta
WHERE coletado_em < now() - INTERVAL '1 year';
