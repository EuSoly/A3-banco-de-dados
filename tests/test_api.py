"""Testes da API com o TestClient do FastAPI.
Requisitos: .env com DATABASE_URL válido e o banco com schema.sql + seed.sql aplicados.
Rode:  pytest -v"""
from fastapi.testclient import TestClient
from api.main import app

cliente = TestClient(app)


def test_listar_categorias_retorna_as_nove():
    r = cliente.get("/categorias")
    assert r.status_code == 200
    assert len(r.json()) >= 9


def test_crud_marca_completo():
    criada = cliente.post("/marcas", json={"nome": "MarcaTesteCRUD"})
    assert criada.status_code == 201
    id_marca = criada.json()["id_marca"]

    assert cliente.get(f"/marcas/{id_marca}").status_code == 200

    alterada = cliente.put(f"/marcas/{id_marca}", json={"nome": "MarcaRenomeada"})
    assert alterada.status_code == 200
    assert alterada.json()["nome"] == "MarcaRenomeada"

    assert cliente.delete(f"/marcas/{id_marca}").status_code == 204
    assert cliente.get(f"/marcas/{id_marca}").status_code == 404


def test_obter_inexistente_404():
    assert cliente.get("/produtos/99999999").status_code == 404


def test_payload_invalido_422():
    # 'nome' ausente -> erro de validação do Pydantic
    assert cliente.post("/marcas", json={}).status_code == 422


def test_marca_duplicada_409():
    # tb_marca.nome é UNIQUE: criar duas iguais deve dar conflito
    cliente.post("/marcas", json={"nome": "DuplicadaX"})
    r = cliente.post("/marcas", json={"nome": "DuplicadaX"})
    assert r.status_code == 409
    # limpeza
    todas = cliente.get("/marcas").json()
    for mk in todas:
        if mk["nome"] == "DuplicadaX":
            cliente.delete(f"/marcas/{mk['id_marca']}")


def test_relatorios_respondem():
    assert cliente.get("/relatorios/catalogo").status_code == 200
    assert cliente.get("/relatorios/marcas").status_code == 200
    assert cliente.get("/relatorios/historico-precos").status_code == 200
    assert cliente.get("/relatorios/compativeis/AM4").status_code == 200
