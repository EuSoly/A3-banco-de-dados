const produto = { nome: 'id_produto', tipo: 'lista', rota: '/produtos', valor: 'id_produto', fixoNaEdicao: true }

export const tabelas = [
  {
    titulo: 'Produtos', grupo: 'Catálogo', rota: '/produtos', chave: ['id_produto'], ocultar: ['link', 'origem'],
    ordem: ['id_produto', 'nome', 'id_categoria', 'id_marca', 'preco', 'criado_em', 'ativo'],
    campos: [
      { nome: 'nome', tipo: 'texto' },
      { nome: 'preco', tipo: 'numero' },
      { nome: 'id_categoria', tipo: 'lista', rota: '/categorias', valor: 'id_categoria' },
      { nome: 'id_marca', tipo: 'lista', rota: '/marcas', valor: 'id_marca' },
      { nome: 'ativo', tipo: 'sim/nao', padrao: true },
    ],
  },
  { titulo: 'Categorias', grupo: 'Catálogo', rota: '/categorias', chave: ['id_categoria'], campos: [{ nome: 'nome', tipo: 'texto' }] },
  { titulo: 'Marcas', grupo: 'Catálogo', rota: '/marcas', chave: ['id_marca'], campos: [{ nome: 'nome', tipo: 'texto' }] },
  {
    titulo: 'Processadores', grupo: 'Especificações', rota: '/processadores', chave: ['id_produto'],
    campos: [produto, { nome: 'socket', tipo: 'texto' }, { nome: 'nucleos', tipo: 'numero' },
      { nome: 'clock_ghz', tipo: 'numero' }, { nome: 'tdp_watts', tipo: 'numero' }],
  },
  {
    titulo: 'Memórias RAM', grupo: 'Especificações', rota: '/memorias', chave: ['id_produto'],
    campos: [produto, { nome: 'capacidade_gb', tipo: 'numero' }, { nome: 'frequencia_mhz', tipo: 'numero' },
      { nome: 'tipo_ddr', tipo: 'texto' }, { nome: 'para_notebook', tipo: 'sim/nao' }],
  },
  {
    titulo: 'Placas de vídeo', grupo: 'Especificações', rota: '/placas-video', chave: ['id_produto'],
    campos: [produto, { nome: 'vram_gb', tipo: 'numero' }, { nome: 'tdp_watts', tipo: 'numero' }],
  },
  {
    titulo: 'Fontes', grupo: 'Especificações', rota: '/fontes', chave: ['id_produto'],
    campos: [produto, { nome: 'potencia_watts', tipo: 'numero' }, { nome: 'certificacao', tipo: 'texto' }],
  },
  {
    titulo: 'Plataformas', grupo: 'Compatibilidade', rota: '/plataformas', chave: ['id_plataforma'],
    campos: [{ nome: 'nome', tipo: 'texto' }, { nome: 'socket', tipo: 'texto' }, { nome: 'tipo_ram', tipo: 'texto' }],
  },
  {
    titulo: 'Compatibilidades', grupo: 'Compatibilidade', rota: '/compatibilidades', chave: ['id_produto', 'id_plataforma'],
    campos: [produto, { nome: 'id_plataforma', tipo: 'lista', rota: '/plataformas', valor: 'id_plataforma' }],
  },
  { titulo: 'Lojas', grupo: 'Preços', rota: '/lojas', chave: ['id_loja'], campos: [{ nome: 'nome', tipo: 'texto' }, { nome: 'url', tipo: 'texto' }] },
  {
    titulo: 'Coletas de preço', grupo: 'Preços', rota: '/coletas', chave: ['id_coleta'],
    campos: [produto, { nome: 'id_loja', tipo: 'lista', rota: '/lojas', valor: 'id_loja' },
      { nome: 'preco', tipo: 'numero' }],
  },
  { titulo: 'Usuários', grupo: 'Usuários e builds', rota: '/usuarios', chave: ['id_usuario'], campos: [{ nome: 'nome', tipo: 'texto' }, { nome: 'email', tipo: 'texto' }] },
  {
    titulo: 'Builds', grupo: 'Usuários e builds', rota: '/builds', chave: ['id_build'],
    campos: [{ nome: 'nome', tipo: 'texto' }, { nome: 'id_usuario', tipo: 'lista', rota: '/usuarios', valor: 'id_usuario' }],
  },
  {
    titulo: 'Itens das builds', grupo: 'Usuários e builds', rota: '/itens-build', chave: ['id_build', 'id_produto'],
    campos: [{ nome: 'id_build', tipo: 'lista', rota: '/builds', valor: 'id_build', fixoNaEdicao: true }, produto,
      { nome: 'quantidade', tipo: 'numero' }],
  },
]
