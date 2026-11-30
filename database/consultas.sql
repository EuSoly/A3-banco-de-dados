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
