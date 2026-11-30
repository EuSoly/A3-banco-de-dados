# HANDOFF — Estado do projeto A3 Banco de Dados (Montagem de PC)

Documento de retomada. Atualizado em 29/11/2026 (noite), após integrar a entrega do Bernardo
e validar banco + API + site de ponta a ponta.

---

## ⭐ COMECE AQUI

Tudo validado no dia 29/11. O que falta é **entregar**:

1. ✅ **PowerPoint**: `Apresentacao_A3_Monte_seu_PC.pptx` (13 slides, com notas do apresentador). Revisar e ajustar com a voz do grupo.
2. **Enviar no Classroom** (prazo 29/11 23:59 — só 1 integrante envia): relatório `.docx`,
   `database/script_completo.sql`, collection `docs/A3-Montagem-de-PC.postman_collection.json`,
   código-fonte (`api/`, `site/`, `tests/`, `database/`) e o PowerPoint. **Nunca** incluir o `.env`.
3. Apresentação em 01/12 (15–20 min). O professor pode pedir **alteração no código ao vivo**:
   todos precisam entender `api/rotas_factory.py`, `api/erros.py`, as consultas e o `site/src/lib/`.

## 1. O que está PRONTO (validado em 29/11)

| Camada | Arquivo(s) | Status |
|---|---|---|
| **DDL** | `database/schema.sql` | ✅ 14 tabelas (inclui `tb_fonte`), PK/FK/UNIQUE/CHECK, 2× `ALTER TABLE`, 3 índices, RLS |
| **DML** | `database/seed.sql` | ✅ 9 categorias, 16 marcas, 3 lojas, 5 plataformas, 3 usuários, 21 produtos, 8 coletas, 3 builds/17 itens, UPDATE e DELETE |
| **DQL** | `database/consultas.sql` | ✅ 7 consultas (período, peças da build, compatibilidade, plataforma, histórico, marcas, nunca usados) |
| **Script único** | `database/script_completo.sql` | ✅ schema+seed+consultas; **executado no Supabase em 29/11** (apaga e recria) |
| **API** | `api/` | ✅ 78 operações, todas respondendo 200 contra o banco real |
| **Testes** | `tests/test_api.py` | ✅ 4 passed (`py -m pytest -v`) |
| **Protótipo** | `site/` | ✅ testado no navegador: Montar PC (3D + avisos de compatibilidade), Relatórios, Administração (CRUD) |
| **DER** | `docs/der-conceitual.png`, `docs/der-logico.png`, `docs/der.md` | ✅ |
| **Collection** | `docs/A3-Montagem-de-PC.postman_collection.json` | ✅ |
| **Relatório** | `Relatorio_A3_Monte_seu_PC.docx` | ✅ bate com o código. Ajustes menores: atualizar o sumário no Word e pôr o link do modelo 3D nas referências |

Origem: o backend/site completos vieram do `A3-banco-de-dados-entrega.zip` do Bernardo (commit
`7039346`, apagado depois) + `site.zip` mais novo (tela de Relatórios). A API menor que existia na
`main` (commit `fc5e2db`) foi substituída por esta, que é a que o relatório descreve.
Mudança feita na integração: a tela `Relatorios.js` não estava ligada ao menu — ligada em `site/src/App.js`.

## 2. COMO RODAR (3 terminais/abas)

```powershell
# 1) uma vez: dependências
py -m pip install -r requirements.txt
cd site; npm install; cd ..

# 2) .env na raiz (NÃO comitar) — molde em .env.example:
# DATABASE_URL=postgresql://postgres.hgzrpvnxuqeanlilidod:<SENHA>@aws-0-us-west-2.pooler.supabase.com:5432/postgres

# 3) API  -> http://localhost:8000/docs
py -m uvicorn api.main:app --reload

# 4) site -> http://localhost:5173
cd site; npm run dev
```

Para voltar o banco ao estado inicial: rodar `database/script_completo.sql` no SQL Editor do Supabase.

## 3. ⚠️ SEGURANÇA

- A senha do banco foi commitada por engano num commit antigo e **continua no histórico** do repo
  público. Recomendação: trocar (Supabase > Settings > Database > Reset password) **antes de 01/12**
  e atualizar o `.env` de quem for apresentar. Se alguém apagar o banco, o `script_completo.sql` restaura.
- Nunca commitar `.env` nem colar senhas em chat. Subir arquivos/pastas, nunca `.zip`.
