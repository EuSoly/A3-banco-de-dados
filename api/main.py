"""Aplicação FastAPI — API de Montagem de PC.
CRUD de todas as tabelas + rotas de relatório. SQL explícito via psycopg2.
Rode com:  uvicorn api.main:app --reload   (docs em http://localhost:8000/docs)"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.rotas_factory import criar_router_crud
from api import rotas_especiais as esp
from api import relatorios
from api import modelos as m

app = FastAPI(title="API Montagem de PC — A3 Banco de Dados")

# CORS: libera o site (Vite em 5173 / React em 3000) a chamar a API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# CRUD de tabelas com chave simples (geradas pela fábrica)
RECURSOS_SIMPLES = [
    ("/marcas",      "tb_marca",      "id_marca",      m.MarcaCriar,      m.MarcaAtualizar),
    ("/categorias",  "tb_categoria",  "id_categoria",  m.CategoriaCriar,  m.CategoriaAtualizar),
    ("/produtos",    "tb_produto",    "id_produto",    m.ProdutoCriar,    m.ProdutoAtualizar),
    ("/plataformas", "tb_plataforma", "id_plataforma", m.PlataformaCriar, m.PlataformaAtualizar),
    ("/lojas",       "tb_loja",       "id_loja",       m.LojaCriar,       m.LojaAtualizar),
    ("/coletas",     "tb_coleta",     "id_coleta",     m.ColetaCriar,     m.ColetaAtualizar),
    ("/usuarios",    "tb_usuario",    "id_usuario",    m.UsuarioCriar,    m.UsuarioAtualizar),
    ("/builds",      "tb_build",      "id_build",      m.BuildCriar,      m.BuildAtualizar),
]
for args in RECURSOS_SIMPLES:
    app.include_router(criar_router_crud(*args))

# CRUD das tabelas especiais (subtipos + associativas de PK composta)
for r in (esp.router_memoria, esp.router_processador, esp.router_placa_video,
          esp.router_compatibilidade, esp.router_item_build):
    app.include_router(r)

# Relatórios (DQL)
app.include_router(relatorios.router)


@app.get("/")
def raiz():
    return {"status": "ok", "docs": "/docs"}
