import psycopg2
from fastapi import APIRouter, HTTPException

from api import db
from api import modelos as m
from api.erros import traduzir_erro

router_compatibilidade = APIRouter(prefix="/compatibilidades", tags=["compatibilidades"])

@router_compatibilidade.get("")
def listar_compatibilidades():
    return db.query("SELECT * FROM tb_compatibilidade ORDER BY id_produto, id_plataforma")

@router_compatibilidade.get("/{id_produto}/{id_plataforma}")
def obter_compatibilidade(id_produto: int, id_plataforma: int):
    linhas = db.query(
        "SELECT * FROM tb_compatibilidade WHERE id_produto = %s AND id_plataforma = %s",
        (id_produto, id_plataforma))
    if not linhas:
        raise HTTPException(404, "Não encontrado.")
    return linhas[0]

@router_compatibilidade.post("", status_code=201)
def criar_compatibilidade(dados: m.CompatibilidadeCriar):
    try:
        return db.exec_write(
            "INSERT INTO tb_compatibilidade (id_produto, id_plataforma) VALUES (%s, %s) RETURNING *",
            (dados.id_produto, dados.id_plataforma))
    except psycopg2.Error as erro:
        raise traduzir_erro(erro)

@router_compatibilidade.put("/{id_produto}/{id_plataforma}")
def atualizar_compatibilidade(id_produto: int, id_plataforma: int, dados: m.CompatibilidadeAtualizar):
    try:
        linha = db.exec_write(
            "UPDATE tb_compatibilidade SET id_plataforma = %s "
            "WHERE id_produto = %s AND id_plataforma = %s RETURNING *",
            (dados.id_plataforma, id_produto, id_plataforma))
    except psycopg2.Error as erro:
        raise traduzir_erro(erro)
    if linha is None:
        raise HTTPException(404, "Não encontrado.")
    return linha

@router_compatibilidade.delete("/{id_produto}/{id_plataforma}", status_code=204)
def excluir_compatibilidade(id_produto: int, id_plataforma: int):
    linha = db.exec_write(
        "DELETE FROM tb_compatibilidade WHERE id_produto = %s AND id_plataforma = %s RETURNING id_produto",
        (id_produto, id_plataforma))
    if linha is None:
        raise HTTPException(404, "Não encontrado.")

router_item_build = APIRouter(prefix="/itens-build", tags=["itens-build"])

@router_item_build.get("")
def listar_itens():
    return db.query("SELECT * FROM tb_item_build ORDER BY id_build, id_produto")

@router_item_build.get("/{id_build}/{id_produto}")
def obter_item(id_build: int, id_produto: int):
    linhas = db.query(
        "SELECT * FROM tb_item_build WHERE id_build = %s AND id_produto = %s",
        (id_build, id_produto))
    if not linhas:
        raise HTTPException(404, "Não encontrado.")
    return linhas[0]

@router_item_build.post("", status_code=201)
def criar_item(dados: m.ItemBuildCriar):
    try:
        return db.exec_write(
            "INSERT INTO tb_item_build (id_build, id_produto, quantidade) VALUES (%s, %s, %s) RETURNING *",
            (dados.id_build, dados.id_produto, dados.quantidade))
    except psycopg2.Error as erro:
        raise traduzir_erro(erro)

@router_item_build.put("/{id_build}/{id_produto}")
def atualizar_item(id_build: int, id_produto: int, dados: m.ItemBuildAtualizar):
    linha = db.exec_write(
        "UPDATE tb_item_build SET quantidade = %s WHERE id_build = %s AND id_produto = %s RETURNING *",
        (dados.quantidade, id_build, id_produto))
    if linha is None:
        raise HTTPException(404, "Não encontrado.")
    return linha

@router_item_build.delete("/{id_build}/{id_produto}", status_code=204)
def excluir_item(id_build: int, id_produto: int):
    linha = db.exec_write(
        "DELETE FROM tb_item_build WHERE id_build = %s AND id_produto = %s RETURNING id_build",
        (id_build, id_produto))
    if linha is None:
        raise HTTPException(404, "Não encontrado.")
