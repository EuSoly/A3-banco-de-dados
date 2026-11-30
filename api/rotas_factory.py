"""Fábrica de routers CRUD. Gera GET (lista), GET/{id}, POST, PUT/{id}, DELETE/{id}
para qualquer tabela de chave simples, com tratamento de erros padronizado."""
from fastapi import APIRouter, HTTPException
import psycopg2
from api import repo


def traduz_erro(e: Exception) -> HTTPException:
    """Violação de integridade do banco -> 409; o resto -> 500."""
    if isinstance(e, psycopg2.errors.UniqueViolation):
        return HTTPException(409, "Registro já existe (valor único duplicado).")
    if isinstance(e, psycopg2.errors.ForeignKeyViolation):
        return HTTPException(409, "Referência inválida (chave estrangeira inexistente).")
    if isinstance(e, psycopg2.errors.CheckViolation):
        return HTTPException(409, "Valor viola uma restrição (CHECK).")
    return HTTPException(500, f"Erro no banco: {e.__class__.__name__}")


def criar_router_crud(prefixo, tabela, pk, ModeloCriar, ModeloAtualizar):
    router = APIRouter(prefix=prefixo, tags=[prefixo.strip("/")])

    @router.get("")
    def listar():
        return repo.listar(tabela)

    @router.get("/{item_id}")
    def obter(item_id: int):
        item = repo.obter(tabela, pk, item_id)
        if not item:
            raise HTTPException(404, "Não encontrado.")
        return item

    @router.post("", status_code=201)
    def criar(payload: ModeloCriar):
        try:
            return repo.criar(tabela, payload.model_dump(exclude_unset=True))
        except psycopg2.Error as e:
            raise traduz_erro(e)

    @router.put("/{item_id}")
    def atualizar(item_id: int, payload: ModeloAtualizar):
        dados = payload.model_dump(exclude_unset=True)
        if not dados:
            raise HTTPException(400, "Nada para atualizar.")
        try:
            item = repo.atualizar(tabela, pk, item_id, dados)
        except psycopg2.Error as e:
            raise traduz_erro(e)
        if not item:
            raise HTTPException(404, "Não encontrado.")
        return item

    @router.delete("/{item_id}", status_code=204)
    def excluir(item_id: int):
        if not repo.excluir(tabela, pk, item_id):
            raise HTTPException(404, "Não encontrado.")
        return None

    return router
