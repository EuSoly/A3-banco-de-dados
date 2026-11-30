# Modelagem do banco — Montagem de PC

As imagens `der-conceitual.png` e `der-logico.png` foram geradas a partir dos
diagramas abaixo (Mermaid). Para editar, cole o código em https://mermaid.live.

## Modelo conceitual (entidades e relacionamentos)

```mermaid
erDiagram
    MARCA ||--o{ PRODUTO : fabrica
    CATEGORIA ||--o{ PRODUTO : classifica
    PRODUTO ||--o| MEMORIA_RAM : "é uma"
    PRODUTO ||--o| PROCESSADOR : "é um"
    PRODUTO ||--o| PLACA_DE_VIDEO : "é uma"
    PRODUTO ||--o| FONTE : "é uma"
    PRODUTO }o--o{ PLATAFORMA : "é compatível com"
    PRODUTO ||--o{ COLETA : "tem preço coletado em"
    LOJA ||--o{ COLETA : registra
    USUARIO ||--o{ BUILD : monta
    BUILD }o--o{ PRODUTO : contém
```

## Modelo lógico (tabelas, chaves e tipos)

```mermaid
erDiagram
    tb_marca ||--o{ tb_produto : "id_marca"
    tb_categoria ||--o{ tb_produto : "id_categoria"
    tb_produto ||--o| tb_memoria_ram : "id_produto"
    tb_produto ||--o| tb_processador : "id_produto"
    tb_produto ||--o| tb_placa_de_video : "id_produto"
    tb_produto ||--o| tb_fonte : "id_produto"
    tb_produto ||--o{ tb_compatibilidade : "id_produto"
    tb_plataforma ||--o{ tb_compatibilidade : "id_plataforma"
    tb_produto ||--o{ tb_coleta : "id_produto"
    tb_loja ||--o{ tb_coleta : "id_loja"
    tb_usuario ||--o{ tb_build : "id_usuario"
    tb_build ||--o{ tb_item_build : "id_build"
    tb_produto ||--o{ tb_item_build : "id_produto"

    tb_marca {
        SERIAL id_marca PK
        VARCHAR nome UK
    }
    tb_categoria {
        SERIAL id_categoria PK
        VARCHAR nome UK
    }
    tb_produto {
        SERIAL id_produto PK
        VARCHAR nome
        NUMERIC preco
        VARCHAR link UK
        VARCHAR origem "scraping | ficticio"
        INT id_categoria FK
        INT id_marca FK
        TIMESTAMP criado_em
        BOOLEAN ativo
    }
    tb_memoria_ram {
        INT id_produto PK,FK
        INT capacidade_gb
        INT frequencia_mhz
        VARCHAR tipo_ddr
        BOOLEAN para_notebook
    }
    tb_processador {
        INT id_produto PK,FK
        VARCHAR socket
        INT nucleos
        NUMERIC clock_ghz
        INT tdp_watts
    }
    tb_placa_de_video {
        INT id_produto PK,FK
        INT vram_gb
        INT tdp_watts
    }
    tb_fonte {
        INT id_produto PK,FK
        INT potencia_watts
        VARCHAR certificacao
    }
    tb_plataforma {
        SERIAL id_plataforma PK
        VARCHAR nome
        VARCHAR socket
        VARCHAR tipo_ram
    }
    tb_compatibilidade {
        INT id_produto PK,FK
        INT id_plataforma PK,FK
    }
    tb_loja {
        SERIAL id_loja PK
        VARCHAR nome
        VARCHAR url
    }
    tb_coleta {
        SERIAL id_coleta PK
        INT id_produto FK
        INT id_loja FK
        NUMERIC preco
        TIMESTAMP coletado_em
    }
    tb_usuario {
        SERIAL id_usuario PK
        VARCHAR nome
        VARCHAR email UK
    }
    tb_build {
        SERIAL id_build PK
        VARCHAR nome
        INT id_usuario FK
        TIMESTAMP criado_em
    }
    tb_item_build {
        INT id_build PK,FK
        INT id_produto PK,FK
        INT quantidade
    }
```

## Cardinalidades

| Relacionamento | Tipo | Como foi implementado |
|---|---|---|
| Marca → Produto | 1:N | FK `id_marca` em `tb_produto` |
| Categoria → Produto | 1:N | FK `id_categoria` em `tb_produto` |
| Produto → Memória / Processador / Placa de vídeo / Fonte | 1:1 (especialização) | a PK da tabela filha é também FK para `tb_produto` |
| Produto ↔ Plataforma | N:N | tabela associativa `tb_compatibilidade` (PK composta) |
| Produto → Coleta ← Loja | 1:N e 1:N | `tb_coleta` guarda o histórico de preços |
| Usuário → Build | 1:N | FK `id_usuario` em `tb_build` |
| Build ↔ Produto | N:N | tabela associativa `tb_item_build` (PK composta + quantidade) |
