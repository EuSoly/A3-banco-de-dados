import { useEffect, useState } from 'react'
import { tabelas } from '../data/tabelas'
import { listar, criar, atualizar, excluir } from '../lib/banco'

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

function mostrar(valor) {
  if (valor === null || valor === undefined) return '—'
  if (valor === true) return 'sim'
  if (valor === false) return 'não'
  return String(valor)
}

export default function Admin() {
  const [indice, setIndice] = useState(0)
  const [linhas, setLinhas] = useState([])
  const [opcoes, setOpcoes] = useState({})
  const [formulario, setFormulario] = useState(formularioVazio(tabelas[0]))
  const [editando, setEditando] = useState(null)
  const [mensagem, setMensagem] = useState('')

  const tabela = tabelas[indice]

  function carregar() {
    listar(tabela.rota)
      .then(setLinhas)
      .catch((erro) => setMensagem('✗ ' + erro.message))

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
    setFormulario(formularioVazio(tabela))
    setMensagem('')
    carregar()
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
        setMensagem(editando ? '✓ Registro atualizado (PUT).' : '✓ Registro cadastrado (POST).')
        setEditando(null)
        setFormulario(formularioVazio(tabela))
        carregar()
      })
      .catch((erro) => setMensagem('✗ ' + erro.message))
  }

  function editar(linha) {
    const novo = {}
    for (const campo of tabela.campos) {
      novo[campo.nome] = linha[campo.nome] ?? valorInicial(campo)
    }
    setFormulario(novo)
    setEditando(linha)
    setMensagem('')
  }

  function apagar(linha) {
    if (!window.confirm('Excluir este registro?')) return
    excluir(tabela.rota, chaveDaLinha(tabela, linha))
      .then(() => {
        setMensagem('✓ Registro excluído (DELETE).')
        carregar()
      })
      .catch((erro) => setMensagem('✗ ' + erro.message))
  }

  function cancelar() {
    setEditando(null)
    setFormulario(formularioVazio(tabela))
  }

  let colunas = []
  if (linhas.length > 0) colunas = Object.keys(linhas[0])

  return (
    <div className="flex flex-1 overflow-hidden">
      <nav className="w-56 overflow-y-auto border-r border-zinc-800 bg-zinc-900 p-4">
        <p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">Tabelas</p>
        {tabelas.map((t, i) => (
          <button
            key={t.rota}
            onClick={() => setIndice(i)}
            className={'block w-full rounded-lg px-3 py-2 text-left text-sm ' +
              (i === indice ? 'bg-violet-950 text-violet-300' : 'text-zinc-400 hover:text-white')}
          >
            {t.titulo}
          </button>
        ))}
      </nav>

      <main className="flex-1 overflow-y-auto p-6">
        <h2 className="text-2xl font-bold">{tabela.titulo}</h2>
        <p className="text-sm text-zinc-500">API: {tabela.rota}</p>

        <form onSubmit={salvar} className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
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
                  <label key={campo.nome} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={Boolean(valor)} onChange={(e) => mudar(e.target.checked)} />
                    {campo.nome}
                  </label>
                )
              }

              if (campo.tipo === 'lista') {
                const lista = opcoes[campo.nome] || []
                return (
                  <label key={campo.nome} className="flex flex-col gap-1 text-xs text-zinc-400">
                    {campo.nome}
                    <select
                      value={valor}
                      disabled={bloqueado}
                      onChange={(e) => mudar(e.target.value)}
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white disabled:opacity-50"
                    >
                      <option value="">— escolha —</option>
                      {lista.map((item) => (
                        <option key={item[campo.valor]} value={item[campo.valor]}>
                          {item[campo.valor]} · {item.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                )
              }

              return (
                <label key={campo.nome} className="flex flex-col gap-1 text-xs text-zinc-400">
                  {campo.nome}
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
            {editando && (
              <button type="button" onClick={cancelar} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm">
                Cancelar
              </button>
            )}
          </div>
          {mensagem !== '' && <p className="mt-3 text-sm text-zinc-300">{mensagem}</p>}
        </form>

        <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-xs uppercase text-zinc-500">
              <tr>
                {colunas.map((coluna) => <th key={coluna} className="px-3 py-2">{coluna}</th>)}
                <th className="px-3 py-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha) => (
                <tr key={chaveDaLinha(tabela, linha)} className="border-t border-zinc-800">
                  {colunas.map((coluna) => <td key={coluna} className="px-3 py-2">{mostrar(linha[coluna])}</td>)}
                  <td className="whitespace-nowrap px-3 py-2">
                    <button onClick={() => editar(linha)} className="text-violet-400 hover:text-violet-300">Editar</button>
                    <button onClick={() => apagar(linha)} className="ml-3 text-red-400 hover:text-red-300">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {linhas.length === 0 && <p className="p-4 text-sm text-zinc-500">Nenhum registro.</p>}
        </div>
      </main>
    </div>
  )
}
