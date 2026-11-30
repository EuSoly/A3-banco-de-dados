const URL_DA_API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const CATEGORIAS_DO_BANCO = {
  'Processador': 'cpu',
  'Placa Mãe': 'placa',
  'Memória RAM': 'ram',
  'Placa de Vídeo': 'gpu',
  'Armazenamento': 'armazenamento',
  'Fonte': 'fonte',
  'Gabinete': 'gabinete',
}

async function chamar(metodo, caminho, dados) {
  const opcoes = { method: metodo, headers: {} }
  if (dados !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json'
    opcoes.body = JSON.stringify(dados)
  }

  const resposta = await fetch(URL_DA_API + caminho, opcoes)

  if (!resposta.ok) {
    let mensagem = 'Erro ' + resposta.status
    try {
      const corpo = await resposta.json()
      if (typeof corpo.detail === 'string') mensagem = corpo.detail
      if (Array.isArray(corpo.detail)) mensagem = corpo.detail.map((d) => d.loc.at(-1) + ': ' + d.msg).join('; ')
    } catch {
    }
    throw new Error(mensagem)
  }

  if (resposta.status === 204) return null
  return resposta.json()
}

export function listar(rota) {
  return chamar('GET', rota)
}

export function criar(rota, dados) {
  return chamar('POST', rota, dados)
}

export function atualizar(rota, chave, dados) {
  return chamar('PUT', rota + '/' + chave, dados)
}

export function excluir(rota, chave) {
  return chamar('DELETE', rota + '/' + chave)
}

export function relatorio(caminho) {
  return chamar('GET', '/relatorios' + caminho)
}

export async function buscarProdutos() {
  const linhas = await relatorio('/catalogo')
  const produtos = []

  for (const linha of linhas) {
    const categoria = CATEGORIAS_DO_BANCO[linha.categoria]
    if (!categoria) continue

    const produto = {
      id: linha.id_produto,
      categoria: categoria,
      marca: linha.marca || '',
      nome: linha.nome,
      preco: Number(linha.preco),
    }

    if (categoria === 'cpu') {
      produto.soquete = linha.socket_processador
      produto.consumo = linha.consumo_processador
    }
    if (categoria === 'placa') {
      produto.soquete = linha.socket_placa_mae
      produto.memoria = linha.memoria_placa_mae
    }
    if (categoria === 'ram') produto.memoria = linha.tipo_memoria
    if (categoria === 'gpu') produto.consumo = linha.consumo_placa_video
    if (categoria === 'fonte') produto.potencia = linha.potencia_fonte

    produtos.push(produto)
  }

  if (produtos.length === 0) {
    throw new Error('A API não devolveu nenhum produto')
  }

  return produtos
}

export function buscarUsuarios() {
  return listar('/usuarios')
}

export async function salvarBuild(nome, idUsuario, idsDosProdutos) {
  if (nome.trim() === '') nome = 'Minha build'

  const build = await criar('/builds', { nome: nome, id_usuario: idUsuario })

  try {
    for (const id of idsDosProdutos) {
      await criar('/itens-build', { id_build: build.id_build, id_produto: id, quantidade: 1 })
    }
  } catch (erro) {
    await excluir('/builds', build.id_build)
    throw new Error('Não foi possível salvar as peças: ' + erro.message)
  }

  return build.id_build
}
