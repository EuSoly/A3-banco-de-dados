-- =========================================================
-- Projeto A3 — Banco de Dados — "Montagem de PC"
-- DQL (Data Query Language) — consultas estratégicas com JOIN/agregação
-- =========================================================

-- 1) Relatório completo de uma build: itens, categoria, marca, preço e subtotal.
--    JOIN de 6 tabelas (build → usuario → item_build → produto → categoria → marca).
SELECT
  u.nome       AS usuario,
  b.nome       AS build,
  c.nome       AS categoria,
  m.nome       AS marca,
  p.nome       AS produto,
  ib.quantidade,
  p.preco,
  (ib.quantidade * p.preco) AS subtotal
FROM tb_build b
JOIN tb_usuario    u  ON u.id_usuario   = b.id_usuario
JOIN tb_item_build ib ON ib.id_build    = b.id_build
JOIN tb_produto    p  ON p.id_produto   = ib.id_produto
JOIN tb_categoria  c  ON c.id_categoria = p.id_categoria
LEFT JOIN tb_marca m  ON m.id_marca     = p.id_marca
WHERE b.nome = 'PC Gamer 2000'
ORDER BY c.nome;

-- 2) Preço total de cada build (agregação SUM + GROUP BY).
SELECT
  b.nome AS build,
  SUM(ib.quantidade * p.preco) AS total
FROM tb_build b
JOIN tb_item_build ib ON ib.id_build  = b.id_build
JOIN tb_produto    p  ON p.id_produto = ib.id_produto
GROUP BY b.nome
ORDER BY total DESC;

-- 3) Histórico de preço por produto: menor, maior e médio (MIN/MAX/AVG) nos últimos 90 dias.
SELECT
  p.nome AS produto,
  MIN(co.preco)            AS menor_preco,
  MAX(co.preco)            AS maior_preco,
  ROUND(AVG(co.preco), 2)  AS preco_medio,
  COUNT(*)                 AS n_coletas
FROM tb_coleta co
JOIN tb_produto p ON p.id_produto = co.id_produto
WHERE co.coletado_em >= now() - interval '90 days'
GROUP BY p.nome
ORDER BY preco_medio DESC;

-- 4) Produtos compatíveis com uma plataforma (ex.: socket AM4) — N–N via tb_compatibilidade.
SELECT
  pl.nome AS plataforma,
  c.nome  AS categoria,
  p.nome  AS produto
FROM tb_compatibilidade comp
JOIN tb_plataforma pl ON pl.id_plataforma = comp.id_plataforma
JOIN tb_produto    p  ON p.id_produto     = comp.id_produto
JOIN tb_categoria  c  ON c.id_categoria   = p.id_categoria
WHERE pl.socket = 'AM4'
ORDER BY c.nome;

-- 5) Ranking de marcas por nº de produtos e preço médio (GROUP BY + COUNT + AVG + HAVING).
SELECT
  m.nome AS marca,
  COUNT(p.id_produto)      AS qtd_produtos,
  ROUND(AVG(p.preco), 2)   AS preco_medio
FROM tb_marca m
LEFT JOIN tb_produto p ON p.id_marca = m.id_marca
GROUP BY m.nome
HAVING COUNT(p.id_produto) > 0
ORDER BY qtd_produtos DESC, preco_medio DESC;
