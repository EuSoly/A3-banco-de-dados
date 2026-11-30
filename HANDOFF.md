# HANDOFF — Estado do projeto A3 Banco de Dados (Montagem de PC)

Documento de retomada. Resume o que está pronto, o que falta e como rodar.
Atualizado ao fim da sessão de scaffolding da API.

---

## ⭐ COMECE AQUI (próxima tarefa, uma só)

**O objetivo imediato é RODAR E VALIDAR A API** (`api/`), nada além disso:

```powershell
py -m pip install -r requirements.txt
# criar o .env com DATABASE_URL (use .env.example como molde)
py -m uvicorn api.main:app --reload   # abrir http://localhost:8000/docs
py -m pytest -v
```

**NÃO** trabalhar no site React agora. O site (`site/`) é responsabilidade do **Bernardo**,
é React+Vite, **está só na máquina dele** (não existe neste repositório) e virá depois numa
branch. Ignore qualquer menção a `site/` no README até a API estar validada.

Ordem das pendências está na §4. Faça a #1 (rodar a API) primeiro.

---

## 1. O que já está PRONTO (no repositório)

| Camada | Arquivo(s) | Status |
|---|---|---|
| **DDL** | `database/schema.sql` | ✅ 13 tabelas, PK/FK/UNIQUE/CHECK, `ALTER TABLE`, índices, RLS ligada |
| **DML** | `database/seed.sql` | ✅ carga reproduzível: 9 categorias, 14 marcas, 1 loja, 5 plataformas, 7 produtos (c/ specs 1–1 de RAM/CPU/GPU), compatibilidade, 2 usuários, build "PC Gamer 2000", histórico de preços |
| **DQL** | `database/consultas.sql` | ✅ 5 consultas (relatório de build, total, histórico de preço, compatíveis, ranking de marcas) |
| **API** | `api/` | ✅ FastAPI com CRUD das 13 tabelas + 7 relatórios. **Ainda não executada** (ver §3) |
| **Testes** | `tests/test_api.py` | ✅ escritos (CRUD, 404, 422, 409, relatórios) |
| **Relatório** | `Relatorio_A3_Monte_seu_PC.docx` | ✅ (do Bernardo) |

### Estrutura da API (`api/`)
- `db.py` — conexão psycopg2 + helpers `query` / `exec_write` (lê `DATABASE_URL` do `.env`).
- `repo.py` — CRUD genérico (listar/obter/criar/atualizar/excluir).
- `modelos.py` — validação Pydantic por recurso.
- `rotas_factory.py` — gera CRUD das tabelas de chave simples; traduz erros (404/409).
- `rotas_especiais.py` — subtipos (`/memorias`, `/processadores`, `/placas-video`) e
  associativas de PK composta (`/compatibilidades`, `/itens-build`).
- `relatorios.py` — `/relatorios/catalogo`, `/build/{id}`, `/builds-periodo`,
  `/compativeis/{socket}`, `/compatibilidade-builds`, `/historico-precos`, `/marcas`.
- `main.py` — monta tudo + CORS liberado p/ `localhost:5173` e `localhost:3000`.

Os nomes das rotas seguem o contrato descrito no `README.md` (o site React consome esses).

## 2. Banco de dados (Supabase)

- Projeto Supabase ref: `hgzrpvnxuqeanlilidod`.
- Estado atual: **13 tabelas, 7 produtos** (RLS ligada, sem policies ainda).
- Para recriar do zero: rode `database/schema.sql` e depois `database/seed.sql` no SQL Editor.
  (Se o banco for apagado, é assim que se restaura tudo.)

## 3. COMO RODAR A API (passo que falta validar)

Precisa de Python instalado. No Windows, se `pip`/`python` não forem reconhecidos, use `py -m`:

```powershell
py -m pip install -r requirements.txt

# crie um arquivo .env nesta pasta (NÃO comite — está no .gitignore) com:
# DATABASE_URL=postgresql://postgres.hgzrpvnxuqeanlilidod:<SENHA>@aws-0-us-west-2.pooler.supabase.com:5432/postgres
# (a <SENHA> é a do banco — Supabase > Settings > Database. Use o .env.example como molde.)

py -m uvicorn api.main:app --reload
```

- API em `http://localhost:8000`; Swagger (testar rotas no navegador) em `http://localhost:8000/docs`.
- Testes: `py -m pytest -v` (precisa do `.env` e do schema+seed aplicados).

Se der erro ao subir, copie a mensagem — provavelmente é import faltando (`py -m pip install ...`)
ou `DATABASE_URL` ausente/errado.

## 4. O que ainda FALTA

1. **Rodar e validar a API** (§3) — é o próximo passo imediato.
2. **Bernardo subir o site React + DER (`docs/der.png`) + collection** — idealmente numa
   **branch** (não direto na `main`), pra revisar e integrar sem conflito.
3. **Exportar a collection** da API: com a API no ar, importar `http://localhost:8000/openapi.json`
   no Postman/Insomnia (ou usar a collection que o Bernardo já tiver).
4. **PowerPoint** da apresentação (01/12).

## 5. ⚠️ SEGURANÇA — ler

- O `.env` com a **senha do banco** foi commitado por engano num commit antigo e **continua
  visível no histórico** do repositório público, mesmo tendo sido removido da versão atual.
- O grupo optou por **não trocar a senha** por ora (risco aceito: alguém com a senha pode
  apagar o banco — mas o `seed.sql` restaura tudo).
- **Recomendação:** trocar a senha do banco (Supabase > Settings > Database > Reset database
  password) **antes da apresentação (01/12)** — leva 30s e fecha o buraco. Depois de trocar,
  atualize o `.env` local (e avise o Bernardo pra atualizar o dele).
- Regra geral: **nunca** commitar `.env` nem colar senhas/chaves em chat. Subir sempre por
  arquivos/pastas (nunca `.zip`) e nunca incluir o `.env`.

## 6. Histórico recente do repo

`fc5e2db` API FastAPI · `852577e` merge + remove .env · `887f989` seed+consultas ·
`eb4eb72` seed (cadeia N–N) · `962cf8b` DDL + RLS.
