from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api import modelos as m
from api import relatorios
from api.rotas_especiais import router_compatibilidade, router_item_build
from api.rotas_factory import criar_router_crud

app = FastAPI(title="API Montagem de PC — A3 Banco de Dados")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TABELAS = [
    ("/marcas",        "tb_marca",          "id_marca",      m.MarcaCriar,       m.MarcaAtualizar),
    ("/categorias",    "tb_categoria",      "id_categoria",  m.CategoriaCriar,   m.CategoriaAtualizar),
    ("/produtos",      "tb_produto",        "id_produto",    m.ProdutoCriar,     m.ProdutoAtualizar),
    ("/memorias",      "tb_memoria_ram",    "id_produto",    m.MemoriaRamCriar,  m.MemoriaRamAtualizar),
    ("/processadores", "tb_processador",    "id_produto",    m.ProcessadorCriar, m.ProcessadorAtualizar),
    ("/placas-video",  "tb_placa_de_video", "id_produto",    m.PlacaVideoCriar,  m.PlacaVideoAtualizar),
    ("/fontes",        "tb_fonte",          "id_produto",    m.FonteCriar,       m.FonteAtualizar),
    ("/plataformas",   "tb_plataforma",     "id_plataforma", m.PlataformaCriar,  m.PlataformaAtualizar),
    ("/lojas",         "tb_loja",           "id_loja",       m.LojaCriar,        m.LojaAtualizar),
    ("/coletas",       "tb_coleta",         "id_coleta",     m.ColetaCriar,      m.ColetaAtualizar),
    ("/usuarios",      "tb_usuario",        "id_usuario",    m.UsuarioCriar,     m.UsuarioAtualizar),
    ("/builds",        "tb_build",          "id_build",      m.BuildCriar,       m.BuildAtualizar),
]

for prefixo, tabela, pk, ModeloCriar, ModeloAtualizar in TABELAS:
    app.include_router(criar_router_crud(prefixo, tabela, pk, ModeloCriar, ModeloAtualizar))

app.include_router(router_compatibilidade)
app.include_router(router_item_build)

app.include_router(relatorios.router)

@app.get("/", tags=["inicio"])
def inicio():
    return {"mensagem": "API da Montagem de PC no ar. Veja /docs para testar as rotas."}
