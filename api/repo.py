from api import db

def listar(tabela, pk):
    return db.query(f"SELECT * FROM {tabela} ORDER BY {pk}")

def obter(tabela, pk, valor):
    linhas = db.query(f"SELECT * FROM {tabela} WHERE {pk} = %s", (valor,))
    return linhas[0] if linhas else None

def criar(tabela, dados):
    colunas = ", ".join(dados.keys())
    marcadores = ", ".join(["%s"] * len(dados))
    sql = f"INSERT INTO {tabela} ({colunas}) VALUES ({marcadores}) RETURNING *"
    return db.exec_write(sql, tuple(dados.values()))

def atualizar(tabela, pk, valor, dados):
    sets = ", ".join(f"{coluna} = %s" for coluna in dados)
    sql = f"UPDATE {tabela} SET {sets} WHERE {pk} = %s RETURNING *"
    return db.exec_write(sql, (*dados.values(), valor))

def excluir(tabela, pk, valor):
    linha = db.exec_write(f"DELETE FROM {tabela} WHERE {pk} = %s RETURNING {pk}", (valor,))
    return linha is not None
