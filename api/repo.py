"""Repositório genérico: monta o SQL de CRUD a partir do nome da tabela, da chave
primária e de um dicionário de dados. Os nomes de coluna vêm sempre do código
(dos modelos Pydantic), nunca do usuário final — por isso é seguro interpolar o
identificador da tabela/coluna; os VALORES vão sempre parametrizados (%s)."""
from api import db


def listar(tabela):
    return db.query(f"SELECT * FROM {tabela} ORDER BY 1")


def obter(tabela, pk, valor):
    linhas = db.query(f"SELECT * FROM {tabela} WHERE {pk} = %s", (valor,))
    return linhas[0] if linhas else None


def criar(tabela, dados: dict):
    colunas = ", ".join(dados.keys())
    marcadores = ", ".join(["%s"] * len(dados))
    sql = f"INSERT INTO {tabela} ({colunas}) VALUES ({marcadores}) RETURNING *"
    return db.exec_write(sql, tuple(dados.values()))


def atualizar(tabela, pk, valor, dados: dict):
    sets = ", ".join(f"{c} = %s" for c in dados)
    sql = f"UPDATE {tabela} SET {sets} WHERE {pk} = %s RETURNING *"
    return db.exec_write(sql, (*dados.values(), valor))


def excluir(tabela, pk, valor):
    row = db.exec_write(f"DELETE FROM {tabela} WHERE {pk} = %s RETURNING {pk}", (valor,))
    return row is not None
