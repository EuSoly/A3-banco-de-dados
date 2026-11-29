# A3 — Banco de Dados — Montagem de PC

Projeto semestral da UC de **Banco de Dados** (2026/2).

Sistema de **montagem de PCs**: cataloga componentes de hardware, deixa o usuário montar
*builds* num modelo 3D, avisa quando as peças não são compatíveis e guarda as builds e o
histórico de preços num banco PostgreSQL.

## Arquitetura

```
Site (React + Vite)  →  API (FastAPI + psycopg2)  →  PostgreSQL (Supabase)
 site/                   api/                         database/
```

O site **nunca** acessa o banco direto: tudo passa pela nossa API, que executa SQL
explícito (sem ORM). O RLS fica ligado no Supabase sem policies, então a chave pública não
lê nem altera nada; a API conecta pela connection string e não é bloqueada.

## O que tem em cada pasta

| Pasta / arquivo | Conteúdo |
|---|---|
| `database/schema.sql` | **DDL**: `CREATE TABLE` das 14 tabelas, PK/FK/UNIQUE/CHECK, `ALTER TABLE`, índices, RLS |
| `database/seed.sql` | **DML**: carga fictícia (`INSERT`) + exemplos de `UPDATE` e `DELETE` |
| `database/consultas.sql` | **DQL**: 7 consultas com `JOIN`, `GROUP BY`, `LEFT JOIN` |
| `database/script_completo.sql` | os três arquivos acima juntos, para executar de uma vez |
| `api/` | API com **CRUD (GET, POST, PUT, DELETE) de todas as tabelas** + rotas de relatório |
| `tests/` | testes automáticos da API (pytest) |
| `site/` | protótipo: tela de montagem 3D e **Administração** (CRUD) |
| `docs/der.md` + `.png` | modelo conceitual e lógico (DER) |
| `docs/A3-Montagem-de-PC.postman_collection.json` | collection da API (Postman / Insomnia / Thunder Client) |

## Tabelas

`tb_marca`, `tb_categoria`, `tb_produto`, especializações 1:1 (`tb_memoria_ram`,
`tb_processador`, `tb_placa_de_video`, `tb_fonte`), `tb_plataforma` +
`tb_compatibilidade` (N:N), `tb_loja` + `tb_coleta` (histórico de preços), `tb_usuario`,
`tb_build` + `tb_item_build` (N:N).

## Como rodar

### 1. Banco
No Supabase, abra o **SQL Editor**, cole o conteúdo de `database/script_completo.sql` e
execute. O script apaga e recria as tabelas, então pode ser rodado de novo sempre que
quiser voltar aos dados iniciais.

### 2. API (Python)
Na pasta do projeto:

```bash
pip install -r requirements.txt
copy .env.example .env        # no Windows (no Linux/Mac: cp)
# edite o .env e coloque a connection string do Supabase (Session pooler)
uvicorn api.main:app --reload
```

A API fica em `http://localhost:8000`. Em `http://localhost:8000/docs` dá para testar
todas as rotas pelo navegador (Swagger).

Testes: `pytest` (com a API apontando para um banco com o script aplicado).

### 3. Site
Em outro terminal:

```bash
cd site
npm install      # só na primeira vez
npm run dev
```

Abra `http://localhost:5173`. Deixe a API rodando ao mesmo tempo.

## Rotas da API

| Recurso | Rotas |
|---|---|
| Tabelas com chave simples (`/marcas`, `/categorias`, `/produtos`, `/memorias`, `/processadores`, `/placas-video`, `/fontes`, `/plataformas`, `/lojas`, `/coletas`, `/usuarios`, `/builds`) | `GET /recurso`, `GET /recurso/{id}`, `POST /recurso`, `PUT /recurso/{id}`, `DELETE /recurso/{id}` |
| Tabelas com chave composta (`/compatibilidades`, `/itens-build`) | `GET /recurso`, `GET /recurso/{id1}/{id2}`, `POST /recurso`, `PUT /recurso/{id1}/{id2}`, `DELETE /recurso/{id1}/{id2}` |
| Relatórios | `/relatorios/catalogo`, `/relatorios/builds-periodo?inicio=&fim=`, `/relatorios/build/{id}`, `/relatorios/compatibilidade-builds`, `/relatorios/compativeis/{socket}`, `/relatorios/historico-precos`, `/relatorios/marcas` |

Erros: id inexistente → `404`; JSON inválido → `422`; chave estrangeira / valor único /
CHECK violados → `409`.

## Créditos

Modelo 3D "Pc Gamer" por Bee.Lucas (CC BY 4.0).
