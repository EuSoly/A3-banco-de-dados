"""Routers das tabelas especiais:
- subtipos (PK = id_produto): reaproveitam a fábrica, só mudando a PK;
- associativas (PK composta): CRUD escrito à mão por causa da chave dupla."""
from fastapi import APIRouter, HTTPException
import psycopg2
from api import repo, db
from api.rotas_factory import criar_router_crud, traduz_erro
from api import modelos as m

# Subtipos — PK = id_produto -> a fábrica serve, basta trocar a pk.
router_memoria = criar_router_crud("/memorias", "tb_memoria_ram", "id_produto",
                                   m.MemoriaRamCriar, m.MemoriaRamAtualizar)
router_processador = criar_router_crud("/processadores", "tb_processador", "id_produto",
                                       m.ProcessadorCriar, m.ProcessadorAtualizar)
router_placa_video = criar_router_crud("/placas-video", "tb_placa_de_video", "id_produto",
                                       m.PlacaVideoCriar, m.PlacaVideoAtualizar)

# --- Compatibilidade: PK composta (id_produto, id_plataforma), sem UPDATE ---
router_compatibilidade = APIRouter(prefix="/compatibilidades", tags=["compatibilidades"])

@router_compatibilidade.get("")
def listar_compat():
    return repo.listar("tb_compatibilidade")

@router_compatibilidade.get("/{id_produto}/{id_plataforma}")
def obter_compat(id_produto: int, id_plataforma: int):
    linhas = db.query(
        "SELECT * FROM tb_compatibilidade WHERE id_produto=%s AND id_plataforma=%s",
        (id_produto, id_plataforma))
    if not linhas:
        raise HTTPException(404, "Não encontrado.")
    return linhas[0]

@router_compatibilidade.post("", status_code=201)
def criar_compat(payload: m.CompatibilidadeCriar):
    try:
        return repo.criar("tb_compatibilidade", payload.model_dump())
    except psycopg2.Error as e:
        raise traduz_erro(e)

@router_compatibilidade.delete("/{id_produto}/{id_plataforma}", status_code=204)
def excluir_compat(id_produto: int, id_plataforma: int):
    row = db.exec_write(
        "DELETE FROM tb_compatibilidade WHERE id_produto=%s AND id_plataforma=%s "
        "RETURNING id_produto", (id_produto, id_plataforma))
    if row is None:
        raise HTTPException(404, "Não encontrado.")
    return None

# --- ItemBuild: PK composta (id_build, id_produto) + UPDATE de quantidade ---
router_item_build = APIRouter(prefix="/itens-build", tags=["itens-build"])

@router_item_build.get("")
def listar_itens():
    return repo.listar("tb_item_build")

@router_item_build.get("/{id_build}/{id_produto}")
def obter_item(id_build: int, id_produto: int):
    linhas = db.query(
        "SELECT * FROM tb_item_build WHERE id_build=%s AND id_produto=%s",
        (id_build, id_produto))
    if not linhas:
        raise HTTPException(404, "Não encontrado.")
    return linhas[0]

@router_item_build.post("", status_code=201)
def criar_item(payload: m.ItemBuildCriar):
    try:
        return repo.criar("tb_item_build", payload.model_dump())
    except psycopg2.Error as e:
        raise traduz_erro(e)

@router_item_build.put("/{id_build}/{id_produto}")
def atualizar_item(id_build: int, id_produto: int, payload: m.ItemBuildAtualizar):
    row = db.exec_write(
        "UPDATE tb_item_build SET quantidade=%s WHERE id_build=%s AND id_produto=%s "
        "RETURNING *", (payload.quantidade, id_build, id_produto))
    if row is None:
        raise HTTPException(404, "Não encontrado.")
    return row

@router_item_build.delete("/{id_build}/{id_produto}", status_code=204)
def excluir_item(id_build: int, id_produto: int):
    row = db.exec_write(
        "DELETE FROM tb_item_build WHERE id_build=%s AND id_produto=%s RETURNING id_build",
        (id_build, id_produto))
    if row is None:
        raise HTTPException(404, "Não encontrado.")
    return None
