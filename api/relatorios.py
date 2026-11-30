"""Rotas de relatório (DQL via API): consultas com JOIN/agregação.
Os nomes das rotas seguem o contrato que o site espera."""
from fastapi import APIRouter, HTTPException, Query
from api import db

router = APIRouter(prefix="/relatorios", tags=["relatorios"])


@router.get("/catalogo")
def catalogo():
    """Catálogo completo: produto + categoria + marca + specs (quando houver)."""
    return db.query(
        """
        SELECT p.id_produto, p.nome, p.preco, p.origem, p.ativo,
               c.nome AS categoria, m.nome AS marca,
               r.capacidade_gb, r.frequencia_mhz, r.tipo_ddr, r.para_notebook,
               cpu.socket, cpu.nucleos, cpu.clock_ghz,
               g.vram_gb, g.tdp_watts
        FROM tb_produto p
        JOIN tb_categoria c ON c.id_categoria = p.id_categoria
        LEFT JOIN tb_marca m ON m.id_marca = p.id_marca
        LEFT JOIN tb_memoria_ram r ON r.id_produto = p.id_produto
        LEFT JOIN tb_processador cpu ON cpu.id_produto = p.id_produto
        LEFT JOIN tb_placa_de_video g ON g.id_produto = p.id_produto
        ORDER BY c.nome, p.nome
        """)


@router.get("/build/{id_build}")
def relatorio_build(id_build: int):
    """Itens de uma build com categoria, marca, preço e subtotal + total."""
    itens = db.query(
        """
        SELECT c.nome AS categoria, m.nome AS marca, p.nome AS produto,
               ib.quantidade, p.preco, (ib.quantidade * p.preco) AS subtotal
        FROM tb_item_build ib
        JOIN tb_produto p ON p.id_produto = ib.id_produto
        JOIN tb_categoria c ON c.id_categoria = p.id_categoria
        LEFT JOIN tb_marca m ON m.id_marca = p.id_marca
        WHERE ib.id_build = %s
        ORDER BY c.nome
        """, (id_build,))
    if not itens:
        raise HTTPException(404, "Build sem itens ou inexistente.")
    total = sum(float(i["subtotal"]) for i in itens if i["subtotal"] is not None)
    return {"id_build": id_build, "itens": itens, "total": total}


@router.get("/builds-periodo")
def builds_periodo(inicio: str = Query(...), fim: str = Query(...)):
    """Builds criadas num período, com dono e total (JOIN + agregação + filtro de data)."""
    return db.query(
        """
        SELECT b.id_build, b.nome AS build, u.nome AS dono, b.criado_em,
               COALESCE(SUM(ib.quantidade * p.preco), 0) AS total
        FROM tb_build b
        JOIN tb_usuario u ON u.id_usuario = b.id_usuario
        LEFT JOIN tb_item_build ib ON ib.id_build = b.id_build
        LEFT JOIN tb_produto p ON p.id_produto = ib.id_produto
        WHERE b.criado_em::date BETWEEN %s AND %s
        GROUP BY b.id_build, b.nome, u.nome, b.criado_em
        ORDER BY b.criado_em
        """, (inicio, fim))


@router.get("/compativeis/{socket}")
def compativeis(socket: str):
    """Produtos compatíveis com uma plataforma (pelo socket) — N-N via compatibilidade."""
    return db.query(
        """
        SELECT pl.nome AS plataforma, c.nome AS categoria, p.nome AS produto
        FROM tb_compatibilidade comp
        JOIN tb_plataforma pl ON pl.id_plataforma = comp.id_plataforma
        JOIN tb_produto p ON p.id_produto = comp.id_produto
        JOIN tb_categoria c ON c.id_categoria = p.id_categoria
        WHERE pl.socket = %s
        ORDER BY c.nome
        """, (socket,))


@router.get("/compatibilidade-builds")
def compatibilidade_builds():
    """Para cada build, lista as plataformas comuns a TODOS os itens que declaram
    compatibilidade (itens sem compatibilidade são ignorados). Se houver plataforma
    comum, a build é considerada compatível."""
    return db.query(
        """
        SELECT b.id_build, b.nome AS build, pl.nome AS plataforma_comum
        FROM tb_build b
        JOIN tb_plataforma pl ON NOT EXISTS (
            SELECT 1 FROM tb_item_build ib
            JOIN tb_compatibilidade cc ON cc.id_produto = ib.id_produto
            WHERE ib.id_build = b.id_build
              AND NOT EXISTS (
                  SELECT 1 FROM tb_compatibilidade c2
                  WHERE c2.id_produto = ib.id_produto
                    AND c2.id_plataforma = pl.id_plataforma)
        )
        WHERE EXISTS (
            SELECT 1 FROM tb_item_build ib
            JOIN tb_compatibilidade c ON c.id_produto = ib.id_produto
            WHERE ib.id_build = b.id_build)
        ORDER BY b.nome, pl.nome
        """)


@router.get("/historico-precos")
def historico_precos():
    """Menor, maior e preço médio por produto (MIN/MAX/AVG) nos últimos 90 dias."""
    return db.query(
        """
        SELECT p.nome AS produto,
               MIN(co.preco) AS menor_preco,
               MAX(co.preco) AS maior_preco,
               ROUND(AVG(co.preco), 2) AS preco_medio,
               COUNT(*) AS n_coletas
        FROM tb_coleta co
        JOIN tb_produto p ON p.id_produto = co.id_produto
        WHERE co.coletado_em >= now() - interval '90 days'
        GROUP BY p.nome
        ORDER BY preco_medio DESC
        """)


@router.get("/marcas")
def ranking_marcas():
    """Ranking de marcas por nº de produtos e preço médio (GROUP BY + agregação)."""
    return db.query(
        """
        SELECT m.nome AS marca,
               COUNT(p.id_produto) AS qtd_produtos,
               ROUND(AVG(p.preco), 2) AS preco_medio
        FROM tb_marca m
        LEFT JOIN tb_produto p ON p.id_marca = m.id_marca
        GROUP BY m.nome
        HAVING COUNT(p.id_produto) > 0
        ORDER BY qtd_produtos DESC, preco_medio DESC
        """)
