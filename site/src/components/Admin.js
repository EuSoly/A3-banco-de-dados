import { useEffect, useState } from 'react'
import { tabelas } from '../data/tabelas'
import { listar, criar, atualizar, excluir } from '../lib/banco'

// Nome amigável de cada coluna do banco (o que não estiver aqui aparece como veio).
const ROTULOS = {
  id_produto: 'Produto', id_categoria: 'Categoria', id_marca: 'Marca', id_usuario: 'Usuário',
  id_loja: 'Loja', id_plataforma: 'Plataforma', id_build: 'Build',
  nome: 'Nome', preco: 'Preço', ativo: 'Ativo', criado_em: 'Criado em', coletado_em: 'Coletado em',
  email: 'E-mail', url: 'Site', socket: 'Soquete', nucleos: 'Núcleos', clock_ghz: 'Clock (GHz)',
  tdp_watts: 'Consumo (W)', capacidade_gb: 'Capacidade (GB)', frequencia_mhz: 'Frequência (MHz)',
  tipo_ddr: 'Tipo', para_notebook: 'Notebook', vram_gb: 'VRAM (GB)', potencia_watts: 'Potência (W)',
  certificacao: 'Certificação', tipo_ram: 'Tipo de RAM', quantidade: 'Quantidade',
}

function rotulo(coluna) {
  return ROTULOS[coluna] || coluna
}

function valorInicial(campo) {
  if (campo.tipo === 'sim/nao') return campo.padrao === true
  return ''
}

function formularioVazio(tabela) {
  const formulario = {}
  for (const campo of tabela.campos) {
    formulario[campo.nome] = valorInicial(campo)
  }
  return formulario
}

function chaveDaLinha(tabela, linha) {
  return tabela.chave.map((coluna) => linha[coluna]).join('/')
}

function montarDados(tabela, formulario, editando) {
  const dados = {}
  for (const campo of tabela.campos) {
    if (editando && campo.fixoNaEdicao) continue

    const valor = formulario[campo.nome]
    if (campo.tipo === 'sim/nao') {
      dados[campo.nome] = Boolean(valor)
    } else if (valor === '' || valor === null || valor === undefined) {
      if (editando) dados[campo.nome] = null
    } else if (campo.tipo === 'numero' || campo.tipo === 'lista') {
      dados[campo.nome] = Number(valor)
    } else {
      dados[campo.nome] = valor
    }
  }
  return dados
}

// Chave estrangeira -> nome do registro ligado (ex.: id_categoria 5 -> "Armazenamento").
function nomeLigado(tabela, opcoes, coluna, valor) {
  const campo = tabela.campos.find((c) => c.nome === coluna && c.tipo === 'lista')
  if (!campo) return null
  const item = (opcoes[coluna] || []).find((o) => o[campo.valor] === valor)
  return item ? item.nome : null
}

// Texto que aparece na célula da tabela.
function formatar(tabela, opcoes, coluna, valor) {
  if (valor === null || valor === undefined || valor === '') return '—'
  const ligado = nomeLigado(tabela, opcoes, coluna, valor)
  if (ligado) return ligado
  if (coluna === 'preco') return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  if (coluna.endsWith('_em')) return new Date(valor).toLocaleDateString('pt-BR')
  return String(valor)
}

export default function Admin() {
  const [indice, setIndice] = useState(0)
  const [linhas, setLinhas] = useState([])
  const [opcoes, setOpcoes] = useState({})
  const [formulario, setFormulario] = useState(formularioVazio(tabelas[0]))
  const [editando, setEditando] = useState(null)
  const [formAberto, setFormAberto] = useState(false)
  const [mensagem, setMensagem] = useState(null)
  const [busca, setBusca] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('')

  const tabela = tabelas[indice]

  // aindaAberta: evita que a resposta atrasada de outra tabela sobrescreva esta.
  function carregar(aindaAberta = () => true) {
    listar(tabela.rota)
      .then((lista) => { if (aindaAberta()) setLinhas(lista) })
      .catch((erro) => { if (aindaAberta()) setMensagem({ ok: false, texto: erro.message }) })

    for (const campo of tabela.campos) {
      if (campo.tipo !== 'lista') continue
      listar(campo.rota).then((lista) => {
        setOpcoes((atuais) => ({ ...atuais, [campo.nome]: lista }))
      })
    }
  }

  useEffect(() => {
    setLinhas([])
    setEditando(null)
    setFormAberto(false)
    setFormulario(formularioVazio(tabela))
    setMensagem(null)
    setBusca('')
    setFiltroCategoria('')
    let aberta = true
    carregar(() => aberta)
    return () => { aberta = false }
  }, [indice])

  function salvar(evento) {
    evento.preventDefault()
    const dados = montarDados(tabela, formulario, editando)

    let pedido
    if (editando) {
      pedido = atualizar(tabela.rota, chaveDaLinha(tabela, editando), dados)
    } else {
      pedido = criar(tabela.rota, dados)
    }

    pedido
      .then(() => {
        setMensagem({ ok: true, texto: editando ? 'Registro atualizado (PUT).' : 'Registro cadastrado (POST).' })
        fecharFormulario()
        carregar()
      })
      .catch((erro) => setMensagem({ ok: false, texto: erro.message }))
  }

  function novo() {
    setEditando(null)
    setFormulario(formularioVazio(tabela))
    setFormAberto(true)
    setMensagem(null)
  }

  function editar(linha) {
    const dados = {}
    for (const campo of tabela.campos) {
      dados[campo.nome] = linha[campo.nome] ?? valorInicial(campo)
    }
    setFormulario(dados)
    setEditando(linha)
    setFormAberto(true)
    setMensagem(null)
  }

  function apagar(linha) {
    if (!window.confirm('Excluir este registro?')) return
    excluir(tabela.rota, chaveDaLinha(tabela, linha))
      .then(() => {
        setMensagem({ ok: true, texto: 'Registro excluído (DELETE).' })
        carregar()
      })
      .catch((erro) => setMensagem({ ok: false, texto: erro.message }))
  }

  function fecharFormulario() {
    setEditando(null)
    setFormAberto(false)
    setFormulario(formularioVazio(tabela))
  }

  // Colunas visíveis: tudo o que a API devolve, menos as marcadas como ocultas.
  let colunas = []
  if (linhas.length > 0) {
    colunas = Object.keys(linhas[0]).filter((c) => !(tabela.ocultar || []).includes(c))
    if (tabela.ordem) colunas = tabela.ordem.filter((c) => colunas.includes(c))
  }

  // Produtos: agrupados por categoria (e por nome dentro dela), com filtro.
  const ehProdutos = tabela.rota === '/produtos'
  let visiveis = linhas
  if (ehProdutos) {
    const categoria = (linha) => formatar(tabela, opcoes, 'id_categoria', linha.id_categoria)
    visiveis = [...linhas].sort((a, b) =>
      categoria(a).localeCompare(categoria(b)) || a.nome.localeCompare(b.nome))
    if (filtroCategoria !== '') {
      visiveis = visiveis.filter((linha) => String(linha.id_categoria) === filtroCategoria)
    }
  }
  if (busca.trim() !== '') {
    const termo = busca.trim().toLowerCase()
    visiveis = visiveis.filter((linha) =>
      colunas.some((c) => formatar(tabela, opcoes, c, linha[c]).toLowerCase().includes(termo)))
  }

  // Menu lateral agrupado.
  const grupos = []
  tabelas.forEach((t, i) => {
    let grupo = grupos.find((g) => g.nome === t.grupo)
    if (!grupo) {
      grupo = { nome: t.grupo, itens: [] }
      grupos.push(grupo)
    }
    grupo.itens.push({ titulo: t.titulo, i })
  })

  const categorias = opcoes.id_categoria || []

  return (
    <div className="flex flex-1 overflow-hidden">
      <nav className="w-56 shrink-0 overflow-y-auto border-r border-zinc-800 bg-zinc-900 p-4">
        {grupos.map((grupo) => (
          <div key={grupo.nome} className="mb-4">
            <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{grupo.nome}</p>
            {grupo.itens.map(({ titulo, i }) => (
              <button
                key={titulo}
                onClick={() => setIndice(i)}
                className={'block w-full rounded-lg px-3 py-1.5 text-left text-sm ' +
                  (i === indice ? 'bg-violet-950 text-violet-300' : 'text-zinc-400 hover:text-white')}
              >
                {titulo}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">{tabela.titulo}</h2>
            <p className="text-sm text-zinc-500">
              <code className="text-zinc-400">{tabela.rota}</code> · {linhas.length} registros
            </p>
          </div>
          <div className="flex gap-2">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar…"
              className="w-56 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            />
            <button onClick={novo} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">
              + Novo registro
            </button>
          </div>
        </div>

        {mensagem && (
          <p className={'mt-4 rounded-lg border px-4 py-2 text-sm ' +
            (mensagem.ok ? 'border-green-800 bg-green-950 text-green-300' : 'border-red-800 bg-red-950 text-red-300')}>
            {mensagem.ok ? '✓ ' : '✗ '}{mensagem.texto}
          </p>
        )}

        {formAberto && (
          <form onSubmit={salvar} className="mt-4 rounded-xl border border-violet-900 bg-zinc-900 p-4">
            <p className="mb-3 font-semibold">{editando ? 'Editar registro' : 'Novo registro'}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tabela.campos.map((campo) => {
                const bloqueado = editando !== null && campo.fixoNaEdicao === true
                const valor = formulario[campo.nome]

                function mudar(novoValor) {
                  setFormulario({ ...formulario, [campo.nome]: novoValor })
                }

                if (campo.tipo === 'sim/nao') {
                  return (
                    <label key={campo.nome} className="flex items-center gap-2 self-end pb-2 text-sm">
                      <input type="checkbox" checked={Boolean(valor)} onChange={(e) => mudar(e.target.checked)} />
                      {rotulo(campo.nome)}
                    </label>
                  )
                }

                if (campo.tipo === 'lista') {
                  const lista = opcoes[campo.nome] || []
                  return (
                    <label key={campo.nome} className="flex flex-col gap-1 text-xs text-zinc-400">
                      {rotulo(campo.nome)}
                      <select
                        value={valor}
                        disabled={bloqueado}
                        onChange={(e) => mudar(e.target.value)}
                        className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white disabled:opacity-50"
                      >
                        <option value="">— escolha —</option>
                        {lista.map((item) => (
                          <option key={item[campo.valor]} value={item[campo.valor]}>{item.nome}</option>
                        ))}
                      </select>
                    </label>
                  )
                }

                return (
                  <label key={campo.nome} className="flex flex-col gap-1 text-xs text-zinc-400">
                    {rotulo(campo.nome)}
                    <input
                      type={campo.tipo === 'numero' ? 'number' : 'text'}
                      step="any"
                      value={valor}
                      disabled={bloqueado}
                      onChange={(e) => mudar(e.target.value)}
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white disabled:opacity-50"
                    />
                  </label>
                )
              })}
            </div>

            <div className="mt-4 flex gap-2">
              <button type="submit" className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">
                {editando ? 'Salvar alterações' : 'Cadastrar'}
              </button>
              <button type="button" onClick={fecharFormulario} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm">
                Cancelar
              </button>
            </div>
          </form>
        )}

        {ehProdutos && categorias.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {[{ id_categoria: '', nome: 'Todas' }, ...categorias].map((c) => {
              const ativo = String(c.id_categoria) === filtroCategoria
              const qtd = c.id_categoria === ''
                ? linhas.length
                : linhas.filter((l) => l.id_categoria === c.id_categoria).length
              if (qtd === 0) return null
              return (
                <button
                  key={c.nome}
                  onClick={() => setFiltroCategoria(String(c.id_categoria))}
                  className={'rounded-full border px-3 py-1 text-xs ' +
                    (ativo ? 'border-violet-500 bg-violet-950 text-violet-200' : 'border-zinc-700 text-zinc-400 hover:text-white')}
                >
                  {c.nome} <span className="text-zinc-500">{qtd}</span>
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-xs text-zinc-400">
              <tr>
                {colunas.map((coluna) => (
                  <th key={coluna} className={'whitespace-nowrap px-3 py-2 font-semibold' + (coluna === 'preco' ? ' text-right' : '')}>
                    {tabela.chave.length === 1 && coluna === tabela.chave[0] && !nomeLigado(tabela, opcoes, coluna, linhas[0]?.[coluna])
                      ? '#'
                      : rotulo(coluna)}
                  </th>
                ))}
                <th className="px-3 py-2 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((linha) => (
                <tr key={chaveDaLinha(tabela, linha)} className="border-t border-zinc-800 hover:bg-zinc-900/60">
                  {colunas.map((coluna) => {
                    const valor = linha[coluna]
                    if (valor === true || valor === false) {
                      return (
                        <td key={coluna} className="px-3 py-2">
                          <span className={'rounded-full px-2 py-0.5 text-xs ' +
                            (valor ? 'bg-green-950 text-green-300' : 'bg-zinc-800 text-zinc-400')}>
                            {valor ? 'Sim' : 'Não'}
                          </span>
                        </td>
                      )
                    }
                    const ehChave = tabela.chave.length === 1 && coluna === tabela.chave[0]
                    const ehLigado = nomeLigado(tabela, opcoes, coluna, valor) !== null
                    return (
                      <td
                        key={coluna}
                        className={'px-3 py-2 ' +
                          (ehChave && !ehLigado ? 'text-zinc-500 ' : '') +
                          (coluna === 'preco' ? 'whitespace-nowrap text-right tabular-nums ' : '') +
                          (ehLigado && coluna !== 'id_produto' ? 'text-violet-300 ' : '')}
                      >
                        {formatar(tabela, opcoes, coluna, valor)}
                      </td>
                    )
                  })}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    <button onClick={() => editar(linha)} className="text-violet-400 hover:text-violet-300">Editar</button>
                    <button onClick={() => apagar(linha)} className="ml-3 text-red-400 hover:text-red-300">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visiveis.length === 0 && (
            <p className="p-4 text-sm text-zinc-500">{linhas.length === 0 ? 'Carregando…' : 'Nenhum registro encontrado.'}</p>
          )}
        </div>
      </main>
    </div>
  )
}
