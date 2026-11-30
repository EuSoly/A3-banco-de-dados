import psycopg2
from fastapi import APIRouter, HTTPException

from api import repo
from api.erros import traduzir_erro

def criar_router_crud(prefixo, tabela, pk, ModeloCriar, ModeloAtualizar):
    router = APIRouter(prefix=prefixo, tags=[prefixo.strip("/")])

    @router.get("")
    def listar():
        return repo.listar(tabela, pk)

    @router.get("/{item_id}")
    def obter(item_id: int):
        item = repo.obter(tabela, pk, item_id)
        if not item:
            raise HTTPException(404, "Não encontrado.")
        return item

    @router.post("", status_code=201)
    def criar(dados: ModeloCriar):
        try:
            return repo.criar(tabela, dados.model_dump(exclude_unset=True))
        except psycopg2.Error as erro:
            raise traduzir_erro(erro)

    @router.put("/{item_id}")
    def atualizar(item_id: int, dados: ModeloAtualizar):
        campos = dados.model_dump(exclude_unset=True)
        if not campos:
            raise HTTPException(400, "Nada para atualizar.")
        try:
            item = repo.atualizar(tabela, pk, item_id, campos)
        except psycopg2.Error as erro:
            raise traduzir_erro(erro)
        if not item:
            raise HTTPException(404, "Não encontrado.")
        return item

    @router.delete("/{item_id}", status_code=204)
    def excluir(item_id: int):
        try:
            apagou = repo.excluir(tabela, pk, item_id)
        except psycopg2.Error as erro:
            raise traduzir_erro(erro, ao_excluir=True)
        if not apagou:
            raise HTTPException(404, "Não encontrado.")

    return router
