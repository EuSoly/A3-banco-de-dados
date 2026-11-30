-- =========================================================
-- SCRIPT COMPLETO DA ENTREGA: DDL + DML + DQL
-- Gerado juntando database/schema.sql, seed.sql e consultas.sql.
-- Pode ser executado de uma vez num PostgreSQL vazio.
-- =========================================================

-- =========================================================
-- Projeto A3 — Banco de Dados — "Montagem de PC"
-- DDL (Data Definition Language)
-- Banco: PostgreSQL (Supabase)
-- Ordem de execução: schema.sql -> seed.sql -> consultas.sql
-- =========================================================

-- Recria o banco do zero: apaga as tabelas antigas (se existirem).
-- ATENÇÃO: isso apaga todos os dados das tabelas abaixo.
DROP TABLE IF EXISTS tb_item_build, tb_build, tb_usuario, tb_coleta, tb_loja,
  tb_compatibilidade, tb_plataforma, tb_fonte, tb_placa_de_video, tb_processador,
  tb_memoria_ram, tb_produto, tb_categoria, tb_marca CASCADE;

-- Marcas de componentes (Kingston, AMD, NVIDIA, ...)
CREATE TABLE tb_marca (
  id_marca   SERIAL PRIMARY KEY,
  nome       VARCHAR(80) NOT NULL UNIQUE
);

-- Categorias de componentes (Memória RAM, Processador, ...)
CREATE TABLE tb_categoria (
  id_categoria SERIAL PRIMARY KEY,
  nome         VARCHAR(60) NOT NULL UNIQUE
);

-- Produto: entidade central. 'origem' separa dado de scraping de dado fictício.
CREATE TABLE tb_produto (
  id_produto   SERIAL PRIMARY KEY,
  nome         VARCHAR(255) NOT NULL,
  preco        NUMERIC(10,2) CHECK (preco >= 0),
  link         VARCHAR(500) UNIQUE,                 -- chave natural (idempotência da ingestão)
  origem       VARCHAR(10) NOT NULL DEFAULT 'ficticio'
               CHECK (origem IN ('scraping','ficticio')),
  id_categoria INT NOT NULL REFERENCES tb_categoria(id_categoria),
  id_marca     INT REFERENCES tb_marca(id_marca),
  criado_em    TIMESTAMP NOT NULL DEFAULT now()
);

-- ---- Especialização 1–1 (subtipos de produto) ----
-- A PK É a FK para tb_produto => garante no máximo 1 linha de specs por produto.
CREATE TABLE tb_memoria_ram (
  id_produto     INT PRIMARY KEY REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  capacidade_gb  INT,
  frequencia_mhz INT,
  tipo_ddr       VARCHAR(10),
  para_notebook  BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE tb_processador (
  id_produto INT PRIMARY KEY REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  socket     VARCHAR(20),
  nucleos    INT,
  clock_ghz  NUMERIC(4,2)
);

CREATE TABLE tb_placa_de_video (
  id_produto INT PRIMARY KEY REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  vram_gb    INT,
  tdp_watts  INT
);

-- Fonte: guarda a potência, usada na regra de compatibilidade de energia.
CREATE TABLE tb_fonte (
  id_produto     INT PRIMARY KEY REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  potencia_watts INT NOT NULL CHECK (potencia_watts > 0),
  certificacao   VARCHAR(30)
);

-- ---- Compatibilidade (N–N) ----
CREATE TABLE tb_plataforma (
  id_plataforma SERIAL PRIMARY KEY,
  nome          VARCHAR(80) NOT NULL,
  socket        VARCHAR(20),
  tipo_ram      VARCHAR(10)
);

CREATE TABLE tb_compatibilidade (
  id_produto    INT NOT NULL REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  id_plataforma INT NOT NULL REFERENCES tb_plataforma(id_plataforma) ON DELETE CASCADE,
  PRIMARY KEY (id_produto, id_plataforma)             -- PK composta: par único
);

-- ---- Histórico de preços ----
CREATE TABLE tb_loja (
  id_loja SERIAL PRIMARY KEY,
  nome    VARCHAR(80) NOT NULL,
  url     VARCHAR(255)
);

CREATE TABLE tb_coleta (
  id_coleta   SERIAL PRIMARY KEY,
  id_produto  INT NOT NULL REFERENCES tb_produto(id_produto) ON DELETE CASCADE,
  id_loja     INT NOT NULL REFERENCES tb_loja(id_loja),
  preco       NUMERIC(10,2) NOT NULL CHECK (preco >= 0),
  coletado_em TIMESTAMP NOT NULL DEFAULT now()
);

-- ---- Builds (N–N com produto) ----
CREATE TABLE tb_usuario (
  id_usuario SERIAL PRIMARY KEY,
  nome       VARCHAR(120) NOT NULL,
  email      VARCHAR(160) NOT NULL UNIQUE
);

CREATE TABLE tb_build (
  id_build   SERIAL PRIMARY KEY,
  nome       VARCHAR(120) NOT NULL,
  id_usuario INT NOT NULL REFERENCES tb_usuario(id_usuario) ON DELETE CASCADE,
  criado_em  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE tb_item_build (
  id_build   INT NOT NULL REFERENCES tb_build(id_build) ON DELETE CASCADE,
  id_produto INT NOT NULL REFERENCES tb_produto(id_produto),
  quantidade INT NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  PRIMARY KEY (id_build, id_produto)                  -- PK composta: par único
);

-- ---- ALTER TABLE ----
-- 1) Coluna de status lógico: em vez de apagar um produto, marcamos ativo = false.
ALTER TABLE tb_produto ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT true;

-- 2) Consumo do processador, usado no cálculo da fonte recomendada.
ALTER TABLE tb_processador ADD COLUMN tdp_watts INT;

-- Índices para consultas/relatórios frequentes
CREATE INDEX idx_produto_categoria ON tb_produto(id_categoria);
CREATE INDEX idx_coleta_produto    ON tb_coleta(id_produto);
CREATE INDEX idx_item_build_produto ON tb_item_build(id_produto);

-- =========================================================
-- Segurança: Row Level Security (RLS)
-- Ligado em todas as tabelas, sem policies: ninguém de fora
-- (chave pública do Supabase) lê ou altera nada direto.
-- Todo acesso passa pela nossa API, que conecta como dona
-- das tabelas e por isso não é bloqueada pelo RLS.
-- =========================================================
ALTER TABLE tb_marca            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_categoria        ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_produto          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_memoria_ram      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_processador      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_placa_de_video   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_fonte            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_plataforma       ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_compatibilidade  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_loja             ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_coleta           ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_usuario          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_build            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb_item_build       ENABLE ROW LEVEL SECURITY;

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

-- =========================================================
-- Projeto A3 — Banco de Dados — "Montagem de PC"
-- DQL (Data Query Language) — consultas estratégicas
-- Rode DEPOIS de schema.sql e seed.sql.
-- =========================================================

-- 1) Relatório de builds num período: usuário, build, data e valor total.
--    (equivalente ao exemplo do enunciado: "pacientes, médicos e datas
--     de consultas em um período específico")
SELECT u.nome                        AS usuario,
       b.nome                        AS build,
       b.criado_em                   AS data_da_build,
       COUNT(ib.id_produto)          AS qtd_itens,
       SUM(ib.quantidade * p.preco)  AS valor_total
FROM tb_build b
JOIN tb_usuario    u  ON u.id_usuario = b.id_usuario
JOIN tb_item_build ib ON ib.id_build  = b.id_build
JOIN tb_produto    p  ON p.id_produto = ib.id_produto
WHERE b.criado_em BETWEEN '2026-10-01' AND '2026-11-30 23:59:59'
GROUP BY u.nome, b.nome, b.criado_em
ORDER BY b.criado_em;

-- 2) Build completa de um usuário: cada peça com categoria, marca e subtotal.
SELECT u.nome AS usuario, b.nome AS build, c.nome AS categoria,
       m.nome AS marca, p.nome AS produto, ib.quantidade,
       p.preco, (ib.quantidade * p.preco) AS subtotal
FROM tb_build b
JOIN tb_usuario    u  ON u.id_usuario   = b.id_usuario
JOIN tb_item_build ib ON ib.id_build    = b.id_build
JOIN tb_produto    p  ON p.id_produto   = ib.id_produto
JOIN tb_categoria  c  ON c.id_categoria = p.id_categoria
LEFT JOIN tb_marca m  ON m.id_marca     = p.id_marca
WHERE u.email = 'ana@exemplo.com'
ORDER BY b.nome, c.nome;

-- 3) Verificação de compatibilidade de cada build:
--    compara o socket do processador e o tipo da memória com a
--    plataforma da placa-mãe escolhida.
SELECT b.nome        AS build,
       pr.socket     AS socket_processador,
       pl.socket     AS socket_placa_mae,
       mr.tipo_ddr   AS tipo_memoria,
       pl.tipo_ram   AS memoria_aceita_pela_placa,
       CASE
         WHEN pr.socket <> pl.socket   THEN 'Incompatível: socket'
         WHEN mr.tipo_ddr <> pl.tipo_ram THEN 'Incompatível: memória'
         ELSE 'Compatível'
       END AS situacao
FROM tb_build b
-- processador da build
JOIN tb_item_build  i_cpu ON i_cpu.id_build = b.id_build
JOIN tb_processador pr    ON pr.id_produto  = i_cpu.id_produto
-- placa-mãe da build e sua plataforma
JOIN tb_item_build  i_pm  ON i_pm.id_build  = b.id_build
JOIN tb_produto     pm    ON pm.id_produto  = i_pm.id_produto
JOIN tb_categoria   c_pm  ON c_pm.id_categoria = pm.id_categoria AND c_pm.nome = 'Placa Mãe'
JOIN tb_compatibilidade co ON co.id_produto = pm.id_produto
JOIN tb_plataforma  pl    ON pl.id_plataforma = co.id_plataforma
-- memória da build
JOIN tb_item_build  i_ram ON i_ram.id_build = b.id_build
JOIN tb_memoria_ram mr    ON mr.id_produto  = i_ram.id_produto
ORDER BY b.nome;

-- 4) Produtos compatíveis com uma plataforma (ex.: AM4).
SELECT pl.nome AS plataforma, cat.nome AS categoria, p.nome AS produto, p.preco
FROM tb_compatibilidade comp
JOIN tb_plataforma pl  ON pl.id_plataforma = comp.id_plataforma
JOIN tb_produto    p   ON p.id_produto     = comp.id_produto
JOIN tb_categoria  cat ON cat.id_categoria = p.id_categoria
WHERE pl.socket = 'AM4' AND p.ativo = true
ORDER BY cat.nome, p.preco;

-- 5) Histórico de preço por produto nos últimos 90 dias (mín/máx/médio).
SELECT p.nome AS produto,
       MIN(co.preco)           AS menor_preco,
       MAX(co.preco)           AS maior_preco,
       ROUND(AVG(co.preco), 2) AS preco_medio,
       COUNT(*)                AS qtd_coletas
FROM tb_coleta co
JOIN tb_produto p ON p.id_produto = co.id_produto
WHERE co.coletado_em >= now() - INTERVAL '90 days'
GROUP BY p.nome
ORDER BY preco_medio DESC;

-- 6) Ranking de marcas: quantidade de produtos ativos e preço médio.
SELECT m.nome AS marca,
       COUNT(p.id_produto)    AS qtd_produtos,
       ROUND(AVG(p.preco), 2) AS preco_medio
FROM tb_marca m
LEFT JOIN tb_produto p ON p.id_marca = m.id_marca AND p.ativo = true
GROUP BY m.nome
ORDER BY qtd_produtos DESC, preco_medio DESC;

-- 7) Produtos que nunca entraram em nenhuma build (LEFT JOIN + IS NULL).
SELECT c.nome AS categoria, p.nome AS produto
FROM tb_produto p
JOIN tb_categoria c ON c.id_categoria = p.id_categoria
LEFT JOIN tb_item_build ib ON ib.id_produto = p.id_produto
WHERE ib.id_produto IS NULL
ORDER BY c.nome, p.nome;
