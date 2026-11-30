from fastapi.testclient import TestClient

from api.main import app

cliente = TestClient(app)

def test_crud_completo_de_marca():
    resposta = cliente.post("/marcas", json={"nome": "Marca de Teste"})
    assert resposta.status_code == 201
    id_marca = resposta.json()["id_marca"]

    assert cliente.get(f"/marcas/{id_marca}").json()["nome"] == "Marca de Teste"

    resposta = cliente.put(f"/marcas/{id_marca}", json={"nome": "Marca Editada"})
    assert resposta.status_code == 200
    assert resposta.json()["nome"] == "Marca Editada"

    assert cliente.delete(f"/marcas/{id_marca}").status_code == 204
    assert cliente.get(f"/marcas/{id_marca}").status_code == 404

def test_crud_de_build_com_itens():
    usuario = cliente.get("/usuarios").json()[0]
    produto = cliente.get("/produtos").json()[0]

    build = cliente.post("/builds", json={"nome": "Build do teste", "id_usuario": usuario["id_usuario"]}).json()
    id_build = build["id_build"]

    item = cliente.post("/itens-build", json={"id_build": id_build, "id_produto": produto["id_produto"]})
    assert item.status_code == 201

    rota_item = f"/itens-build/{id_build}/{produto['id_produto']}"
    assert cliente.put(rota_item, json={"quantidade": 3}).json()["quantidade"] == 3
    assert cliente.delete(rota_item).status_code == 204

    assert cliente.delete(f"/builds/{id_build}").status_code == 204

def test_validacao_e_erros():
    assert cliente.post("/usuarios", json={"nome": "X", "email": "não-é-email"}).status_code == 422
    assert cliente.get("/produtos/999999").status_code == 404
    assert cliente.post("/builds", json={"nome": "X", "id_usuario": 999999}).status_code == 409
    id_produto = cliente.get("/itens-build").json()[0]["id_produto"]
    assert cliente.delete(f"/produtos/{id_produto}").status_code == 409

def test_relatorios():
    assert len(cliente.get("/relatorios/catalogo").json()) > 0
    periodo = cliente.get("/relatorios/builds-periodo", params={"inicio": "2026-10-01", "fim": "2026-11-30"})
    assert periodo.status_code == 200
    situacoes = [linha["situacao"] for linha in cliente.get("/relatorios/compatibilidade-builds").json()]
    assert "Incompatível: memória" in situacoes
