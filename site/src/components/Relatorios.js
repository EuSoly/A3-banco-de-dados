import { useEffect, useState } from 'react'
import { listar, relatorio } from '../lib/banco'

function mostrar(valor) {
  if (valor === null || valor === undefined) return '—'
  return String(valor)
}

export default function Relatorios() {
  const [escolhido, setEscolhido] = useState('periodo')
  const [inicio, setInicio] = useState('2026-10-01')
  const [fim, setFim] = useState('2026-11-30')
  const [idBuild, setIdBuild] = useState('')
  const [socket, setSocket] = useState('AM4')
  const [builds, setBuilds] = useState([])
  const [linhas, setLinhas] = useState([])
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    listar('/builds').then((lista) => {
      setBuilds(lista)
      if (lista.length > 0) setIdBuild(lista[0].id_build)
    })
  }, [])

  const relatorios = [
    { id: 'periodo', titulo: 'Builds num período', caminho: '/builds-periodo?inicio=' + inicio + '&fim=' + fim },
    { id: 'build', titulo: 'Peças de uma build', caminho: '/build/' + idBuild },
    { id: 'compat', titulo: 'Compatibilidade das builds', caminho: '/compatibilidade-builds' },
    { id: 'plataforma', titulo: 'Produtos por plataforma', caminho: '/compativeis/' + socket },
    { id: 'precos', titulo: 'Histórico de preços (90 dias)', caminho: '/historico-precos' },
    { id: 'marcas', titulo: 'Ranking de marcas', caminho: '/marcas' },
  ]
  const atual = relatorios.find((r) => r.id === escolhido)

  function gerar() {
    setMensagem('')
    relatorio(atual.caminho)
      .then((resultado) => {
        setLinhas(resultado)
        if (resultado.length === 0) setMensagem('Nenhum resultado.')
      })
      .catch((erro) => {
        setLinhas([])
        setMensagem('✗ ' + erro.message)
      })
  }

  useEffect(gerar, [escolhido])

  let colunas = []
  if (linhas.length > 0) colunas = Object.keys(linhas[0])

  return (
    <main className="flex-1 overflow-y-auto p-6">
      <h2 className="text-2xl font-bold">Relatórios</h2>
      <p className="text-sm text-zinc-500">Consultas SELECT com JOIN executadas no banco pela API.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {relatorios.map((r) => (
          <button
            key={r.id}
            onClick={() => setEscolhido(r.id)}
            className={'rounded-lg border px-3 py-2 text-sm ' +
              (r.id === escolhido ? 'border-violet-500 bg-violet-950 text-violet-300' : 'border-zinc-700 text-zinc-400 hover:text-white')}
          >
            {r.titulo}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        {escolhido === 'periodo' && (
          <>
            <label className="flex flex-col text-xs text-zinc-400">De
              <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white" />
            </label>
            <label className="flex flex-col text-xs text-zinc-400">Até
              <input type="date" value={fim} onChange={(e) => setFim(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white" />
            </label>
          </>
        )}
        {escolhido === 'build' && (
          <select value={idBuild} onChange={(e) => setIdBuild(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm">
            {builds.map((b) => <option key={b.id_build} value={b.id_build}>{b.id_build} · {b.nome}</option>)}
          </select>
        )}
        {escolhido === 'plataforma' && (
          <select value={socket} onChange={(e) => setSocket(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm">
            {['AM4', 'AM5', 'LGA1700', 'LGA1851', 'LGA1151'].map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
        <button onClick={gerar} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">
          Gerar relatório
        </button>
      </div>

      {mensagem !== '' && <p className="mt-4 text-sm text-zinc-300">{mensagem}</p>}

      {linhas.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-xs uppercase text-zinc-500">
              <tr>{colunas.map((c) => <th key={c} className="px-3 py-2">{c}</th>)}</tr>
            </thead>
            <tbody>
              {linhas.map((linha, i) => (
                <tr key={i} className="border-t border-zinc-800">
                  {colunas.map((c) => <td key={c} className="px-3 py-2">{mostrar(linha[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
