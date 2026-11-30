import { useEffect, useState } from 'react'
import { categorias } from '../data/catalogo'
import { buscarUsuarios, salvarBuild } from '../lib/banco'
import { problemasDaBuild, problemasDoProduto, detalhesTecnicos, potenciaRecomendada } from '../lib/compatibilidade'

function reais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Painel({ selecionada, setSelecionada, build, produtos, origem, comProblema, escolherProduto, removerProduto }) {
  const [nomeDaBuild, setNomeDaBuild] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [usuarios, setUsuarios] = useState([])
  const [idUsuario, setIdUsuario] = useState('')

  useEffect(() => {
    if (origem !== 'banco') return
    buscarUsuarios()
      .then((lista) => {
        setUsuarios(lista)
        if (lista.length > 0) setIdUsuario(lista[0].id_usuario)
      })
      .catch((erro) => setMensagem('✗ ' + erro.message))
  }, [origem])

  const categoria = categorias.find((c) => c.id === selecionada)
  const problemas = problemasDaBuild(build)
  const escolhidos = Object.values(build)

  let total = 0
  for (const produto of escolhidos) {
    total = total + produto.preco
  }

  function salvar() {
    const ids = []
    for (const produto of escolhidos) {
      ids.push(produto.id)
    }

    setSalvando(true)
    setMensagem('')
    salvarBuild(nomeDaBuild, Number(idUsuario), ids)
      .then((idDaBuild) => {
        setMensagem('✓ Build nº ' + idDaBuild + ' salva no banco!')
        setNomeDaBuild('')
      })
      .catch((erro) => {
        setMensagem('✗ ' + erro.message)
      })
      .finally(() => {
        setSalvando(false)
      })
  }

  let podeSalvar = true
  if (escolhidos.length === 0 || salvando || origem !== 'banco' || idUsuario === '') podeSalvar = false

  if (categoria) {
    const produtosDaCategoria = produtos.filter((produto) => produto.categoria === selecionada)

    return (
      <aside className="w-96 overflow-y-auto border-l border-zinc-800 bg-zinc-900 p-6">
        <button onClick={() => setSelecionada(null)} className="text-sm text-zinc-400 hover:text-white">
          ← Voltar para a build
        </button>
        <h2 className="mt-3 text-2xl font-bold">{categoria.nome}</h2>
        {categoria.dica && <p className="mt-1 text-sm text-zinc-400">{categoria.dica}</p>}
        {selecionada === 'fonte' && (
          <p className="mt-1 text-sm text-zinc-400">Recomendado para esta build: {potenciaRecomendada(build)}W</p>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {produtosDaCategoria.map((produto) => {
            const conflitos = problemasDoProduto(build, produto)

            let estilo = 'border-zinc-800 hover:border-zinc-500'
            if (conflitos.length > 0) estilo = 'border-red-900 opacity-70 hover:opacity-100'
            if (build[selecionada] && build[selecionada].id === produto.id) estilo = 'border-violet-500 bg-violet-950'

            return (
              <button
                key={produto.id}
                onClick={() => {
                  escolherProduto(produto)
                  setSelecionada(null)
                }}
                className={'rounded-xl border p-4 text-left ' + estilo}
              >
                <p className="text-sm text-zinc-400">{produto.marca}</p>
                <p className="font-semibold">{produto.nome}</p>
                {detalhesTecnicos(produto) && <p className="mt-1 text-xs text-zinc-500">{detalhesTecnicos(produto)}</p>}
                <p className="mt-2 font-bold text-violet-400">{reais(produto.preco)}</p>
                {conflitos.map((conflito) => (
                  <p key={conflito.mensagem} className="mt-2 text-xs text-red-400">⚠ {conflito.mensagem}</p>
                ))}
              </button>
            )
          })}
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-96 overflow-y-auto border-l border-zinc-800 bg-zinc-900 p-6">
      <h2 className="text-2xl font-bold">Sua build</h2>
      <p className="mt-1 text-sm text-zinc-400">Clique numa peça do PC (ou na lista) para escolher.</p>

      <ul className="mt-4 flex flex-col gap-2">
        {categorias.map((c) => {
          const produto = build[c.id]
          const temProblema = comProblema.includes(c.id)

          let corDoNome = 'text-green-400'
          if (temProblema) corDoNome = 'text-red-400'

          return (
            <li key={c.id} className="flex items-center justify-between rounded-lg bg-zinc-950 px-4 py-3">
              <button onClick={() => setSelecionada(c.id)} className="flex-1 text-left">
                <p className="text-xs text-zinc-500">{c.nome}</p>
                {produto && <p className={'font-medium ' + corDoNome}>{produto.nome}</p>}
                {!produto && <p className="text-zinc-600">Não escolhido</p>}
              </button>
              {produto && (
                <button onClick={() => removerProduto(c.id)} className="ml-3 text-zinc-500 hover:text-red-400">
                  ✕
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {problemas.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-800 bg-red-950 p-4">
          <p className="font-semibold text-red-400">⚠ Peças incompatíveis</p>
          {problemas.map((problema) => (
            <p key={problema.mensagem} className="mt-1 text-sm text-red-300">{problema.mensagem}</p>
          ))}
        </div>
      )}

      {problemas.length === 0 && escolhidos.length >= 2 && (
        <div className="mt-4 rounded-lg border border-green-800 bg-green-950 p-4">
          <p className="font-semibold text-green-400">✓ Tudo compatível até aqui</p>
        </div>
      )}

      <div className="mt-6 flex justify-between border-t border-zinc-800 pt-4 text-lg font-bold">
        <span>Total</span>
        <span>{reais(total)}</span>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <select
          value={idUsuario}
          onChange={(e) => setIdUsuario(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm"
        >
          {usuarios.length === 0 && <option value="">Nenhum usuário</option>}
          {usuarios.map((usuario) => (
            <option key={usuario.id_usuario} value={usuario.id_usuario}>{usuario.nome}</option>
          ))}
        </select>
        <input
          value={nomeDaBuild}
          onChange={(e) => setNomeDaBuild(e.target.value)}
          placeholder="Nome da build (ex.: PC Gamer do João)"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm"
        />
        <button
          onClick={salvar}
          disabled={!podeSalvar}
          className="rounded-lg bg-violet-600 px-4 py-3 font-semibold hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {salvando ? 'Salvando...' : 'Salvar build'}
        </button>
        {escolhidos.length === 0 && <p className="text-xs text-zinc-500">Escolha pelo menos uma peça para salvar.</p>}
        {origem !== 'banco' && <p className="text-xs text-zinc-500">Só dá para salvar com os produtos do banco de dados.</p>}
        {mensagem !== '' && <p className="text-sm text-zinc-300">{mensagem}</p>}
      </div>
    </aside>
  )
}
