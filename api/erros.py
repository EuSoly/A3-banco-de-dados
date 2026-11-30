import psycopg2
from fastapi import HTTPException

def traduzir_erro(erro, ao_excluir=False):
    if ao_excluir and isinstance(erro, psycopg2.errors.ForeignKeyViolation):
        return HTTPException(409, "Não dá para excluir: este registro está sendo usado em outra tabela.")
    if isinstance(erro, psycopg2.errors.UniqueViolation):
        return HTTPException(409, "Já existe um registro com esse valor (campo único).")
    if isinstance(erro, psycopg2.errors.ForeignKeyViolation):
        return HTTPException(409, "Referência inválida: o registro ligado não existe.")
    if isinstance(erro, psycopg2.errors.CheckViolation):
        return HTTPException(409, "Valor não permitido por uma regra do banco (CHECK).")
    if isinstance(erro, psycopg2.errors.NotNullViolation):
        return HTTPException(400, "Falta um campo obrigatório.")
    return HTTPException(500, f"Erro no banco: {erro.__class__.__name__}")
