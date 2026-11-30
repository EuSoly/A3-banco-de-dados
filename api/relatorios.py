from datetime import date

from fastapi import APIRouter, HTTPException

from api import db

router = APIRouter(prefix="/relatorios", tags=["relatorios"])

@router.get("/catalogo")
def catalogo():
    return db.query("""
        SELECT p.id_produto, p.nome, p.preco,
               c.nome            AS categoria,
               m.nome            AS marca,
               pr.socket         AS socket_processador,
               pr.tdp_watts      AS consumo_processador,
               mr.tipo_ddr       AS tipo_memoria,
               pv.tdp_watts      AS consumo_placa_video,
               f.potencia_watts  AS potencia_fonte,
               pl.socket         AS socket_placa_mae,
               pl.tipo_ram       AS memoria_placa_mae
        FROM tb_produto p
        JOIN tb_categoria c            ON c.id_categoria = p.id_categoria
        LEFT JOIN tb_marca m           ON m.id_marca     = p.id_marca
        LEFT JOIN tb_processador pr    ON pr.id_produto  = p.id_produto
        LEFT JOIN tb_memoria_ram mr    ON mr.id_produto  = p.id_produto
        LEFT JOIN tb_placa_de_video pv ON pv.id_produto  = p.id_produto
        LEFT JOIN tb_fonte f           ON f.id_produto   = p.id_produto
        LEFT JOIN tb_compatibilidade co ON co.id_produto = p.id_produto
                                       AND c.nome = 'Placa Mãe'
        LEFT JOIN tb_plataforma pl     ON pl.id_plataforma = co.id_plataforma
        WHERE p.ativo = true
        ORDER BY p.preco
    """)

@router.get("/builds-periodo")
def builds_no_periodo(inicio: date, fim: date):
    return db.query("""
        SELECT b.id_build, u.nome AS usuario, b.nome AS build,
               b.criado_em AS data_da_build,
               COUNT(ib.id_produto) AS qtd_itens,
               COALESCE(SUM(ib.quantidade * p.preco), 0) AS valor_total
        FROM tb_build b
        JOIN tb_usuario u          ON u.id_usuario = b.id_usuario
        LEFT JOIN tb_item_build ib ON ib.id_build  = b.id_build
        LEFT JOIN tb_produto p     ON p.id_produto = ib.id_produto
        WHERE b.criado_em::date BETWEEN %s AND %s
        GROUP BY b.id_build, u.nome, b.nome, b.criado_em
        ORDER BY b.criado_em
    """, (inicio, fim))

@router.get("/build/{id_build}")
def build_completa(id_build: int):
    linhas = db.query("""
        SELECT u.nome AS usuario, b.nome AS build, c.nome AS categoria,
               m.nome AS marca, p.nome AS produto, ib.quantidade, p.preco,
               (ib.quantidade * p.preco) AS subtotal
        FROM tb_build b
        JOIN tb_usuario    u  ON u.id_usuario   = b.id_usuario
        JOIN tb_item_build ib ON ib.id_build    = b.id_build
        JOIN tb_produto    p  ON p.id_produto   = ib.id_produto
        JOIN tb_categoria  c  ON c.id_categoria = p.id_categoria
        LEFT JOIN tb_marca m  ON m.id_marca     = p.id_marca
        WHERE b.id_build = %s
        ORDER BY c.nome
    """, (id_build,))
    if not linhas:
        raise HTTPException(404, "Build não encontrada ou sem peças.")
    return linhas

@router.get("/compatibilidade-builds")
def compatibilidade_das_builds():
    return db.query("""
        SELECT b.id_build, b.nome AS build,
               pr.socket   AS socket_processador,
               pl.socket   AS socket_placa_mae,
               mr.tipo_ddr AS tipo_memoria,
               pl.tipo_ram AS memoria_aceita_pela_placa,
               CASE
                 WHEN pr.socket <> pl.socket     THEN 'Incompatível: socket'
                 WHEN mr.tipo_ddr <> pl.tipo_ram THEN 'Incompatível: memória'
                 ELSE 'Compatível'
               END AS situacao
        FROM tb_build b
        JOIN tb_item_build  i_cpu ON i_cpu.id_build = b.id_build
        JOIN tb_processador pr    ON pr.id_produto  = i_cpu.id_produto
        JOIN tb_item_build  i_pm  ON i_pm.id_build  = b.id_build
        JOIN tb_produto     pm    ON pm.id_produto  = i_pm.id_produto
        JOIN tb_categoria   c_pm  ON c_pm.id_categoria = pm.id_categoria AND c_pm.nome = 'Placa Mãe'
        JOIN tb_compatibilidade co ON co.id_produto = pm.id_produto
        JOIN tb_plataforma  pl    ON pl.id_plataforma = co.id_plataforma
        JOIN tb_item_build  i_ram ON i_ram.id_build = b.id_build
        JOIN tb_memoria_ram mr    ON mr.id_produto  = i_ram.id_produto
        ORDER BY b.nome
    """)

@router.get("/compativeis/{socket}")
def compativeis_com_plataforma(socket: str):
    return db.query("""
        SELECT pl.nome AS plataforma, cat.nome AS categoria, p.nome AS produto, p.preco
        FROM tb_compatibilidade comp
        JOIN tb_plataforma pl  ON pl.id_plataforma = comp.id_plataforma
        JOIN tb_produto    p   ON p.id_produto     = comp.id_produto
        JOIN tb_categoria  cat ON cat.id_categoria = p.id_categoria
        WHERE pl.socket = %s AND p.ativo = true
        ORDER BY cat.nome, p.preco
    """, (socket,))

@router.get("/historico-precos")
def historico_de_precos(dias: int = 90):
    return db.query("""
        SELECT p.nome AS produto,
               MIN(co.preco) AS menor_preco, MAX(co.preco) AS maior_preco,
               ROUND(AVG(co.preco), 2) AS preco_medio, COUNT(*) AS qtd_coletas
        FROM tb_coleta co
        JOIN tb_produto p ON p.id_produto = co.id_produto
        WHERE co.coletado_em >= now() - make_interval(days => %s)
        GROUP BY p.nome
        ORDER BY preco_medio DESC
    """, (dias,))

@router.get("/marcas")
def ranking_de_marcas():
    return db.query("""
        SELECT m.nome AS marca, COUNT(p.id_produto) AS qtd_produtos,
               ROUND(AVG(p.preco), 2) AS preco_medio
        FROM tb_marca m
        LEFT JOIN tb_produto p ON p.id_marca = m.id_marca AND p.ativo = true
        GROUP BY m.nome
        ORDER BY qtd_produtos DESC, preco_medio DESC
    """)
