"""Conexão com o PostgreSQL (Supabase) e helpers de consulta/escrita.
Usamos psycopg2 com SQL explícito (sem ORM), para o SQL ficar visível e defensável."""
import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()


def get_conn():
    """Abre uma conexão. A string vem do .env (DATABASE_URL), nunca do código."""
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL não definido. Crie um .env (veja .env.example).")
    return psycopg2.connect(url, cursor_factory=RealDictCursor)


def query(sql, params=()):
    """SELECT: devolve uma lista de dicionários."""
    with get_conn() as conn, conn.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchall()


def exec_write(sql, params=()):
    """INSERT/UPDATE/DELETE em transação. Faz commit; em erro, rollback e relança.
    Retorna a linha do RETURNING (ou None, se o comando não tiver RETURNING)."""
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            row = cur.fetchone() if cur.description else None
        conn.commit()
        return row
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
