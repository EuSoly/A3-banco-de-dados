import { useEffect, useState } from 'react'
import { listar, relatorio } from '../lib/banco'

// Nome amigável das colunas que as consultas devolvem.
const ROTULOS = {
  id_build: '#', usuario: 'Usuário', build: 'Build', data_da_build: 'Data', qtd_itens: 'Itens',
  valor_total: 'Valor total', categoria: 'Categoria', marca: 'Marca', produto: 'Produto',
  quantidade: 'Qtd.', preco: 'Preço', subtotal: 'Subtotal', socket_processador: 'Soquete do processador',
  socket_placa_mae: 'Soquete da placa-mãe', tipo_memoria: 'Memória', memoria_aceita_pela_placa: 'Memória aceita pela placa',
  situacao: 'Situação', plataforma: 'Plataforma', menor_preco: 'Menor preço', maior_preco: 'Maior preço',
  preco_medio: 'Preço médio', qtd_coletas: 'Coletas', qtd_produtos: 'Produtos',
}

const DINHEIRO = ['valor_total', 'preco', 'subtotal', 'menor_preco', 'maior_preco', 'preco_medio']
const NUMEROS = [...DINHEIRO, 'qtd_itens', 'quantidade', 'qtd_coletas', 'qtd_produtos']

function reais(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatar(coluna, valor) {
  if (valor === null || valor === undefined) return '—'
  if (DINHEIRO.includes(coluna)) return reais(valor)
  if (coluna.startsWith('data')) return new Date(valor).toLocaleDateString('pt-BR')
  return String(valor)
}

export default function Relatorios() {
  const [escolhido, setEscolhido] = useState('periodo')
  const [inicio, setInicio] = useState('2026-10-01')
  const [fim, setFim] = useState('2026-11-30')
  const [idBuild, setIdBuild] = useState('')
  const [socket, setSocket] = useState('AM4')
  const [builds, setBuilds] = useState([])
  const [plataformas, setPlataformas] = useState([])
  const [linhas, setLinhas] = useState([])
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(false)

  useEffect(() => {
    listar('/builds').then((lista) => {
      setBuilds(lista)
      if (lista.length > 0) setIdBuild(lista[0].id_build)
    })
    listar('/plataformas').then(setPlataformas)
  }, [])

  // Cada relatório: a pergunta que responde, a rota da API e os recursos de SQL usados.
  const relatorios = [
    { id: 'periodo', titulo: 'Builds num período', pergunta: 'Quais builds foram criadas no período, por quem, com quantos itens e qual o valor total?',
      sql: ['JOIN de 4 tabelas', 'LEFT JOIN', 'BETWEEN', 'GROUP BY', 'COUNT', 'SUM'], caminho: '/builds-periodo?inicio=' + inicio + '&fim=' + fim },
    { id: 'build', titulo: 'Peças de uma build', pergunta: 'Quais peças compõem a build, com categoria, marca e subtotal?',
      sql: ['JOIN de 6 tabelas', 'LEFT JOIN'], caminho: '/build/' + idBuild },
    { id: 'compat', titulo: 'Compatibilidade das builds', pergunta: 'Cada build é compatível? (soquete e memória comparados com a placa-mãe)',
      sql: ['JOIN de 9 tabelas', 'tb_item_build com 3 apelidos', 'CASE WHEN'], caminho: '/compatibilidade-builds' },
    { id: 'plataforma', titulo: 'Produtos por plataforma', pergunta: 'Quais produtos ativos são compatíveis com a plataforma escolhida?',
      sql: ['JOIN de 4 tabelas', 'tabela associativa N:N'], caminho: '/compativeis/' + socket },
    { id: 'precos', titulo: 'Histórico de preços', pergunta: 'Qual o menor, o maior e o preço médio de cada produto nos últimos 90 dias?',
      sql: ['JOIN', 'GROUP BY', 'MIN', 'MAX', 'AVG', 'COUNT', 'INTERVAL'], caminho: '/historico-precos' },
    { id: 'marcas', titulo: 'Ranking de marcas', pergunta: 'Quantos produtos ativos e qual o preço médio de cada marca?',
      sql: ['LEFT JOIN', 'GROUP BY', 'COUNT', 'AVG'], caminho: '/marcas' },
  ]
  const atual = relatorios.find((r) => r.id === escolhido)

  // aindaAtual: ignora a resposta se o usuário já trocou de relatório.
  function gerar(aindaAtual = () => true) {
    setMensagem('')
    setCarregando(true)
    relatorio(atual.caminho)
      .then((resultado) => {
        if (!aindaAtual()) return
        setLinhas(resultado)
        if (resultado.length === 0) setMensagem('Nenhum resultado para esse filtro.')
      })
      .catch((erro) => {
        if (!aindaAtual()) return
        setLinhas([])
        setMensagem('✗ ' + erro.message)
      })
      .finally(() => { if (aindaAtual()) setCarregando(false) })
  }

  useEffect(() => {
    if (escolhido === 'build' && idBuild === '') return
    setLinhas([])
    let atualAinda = true
    gerar(() => atualAinda)
    return () => { atualAinda = false }
  }, [escolhido, idBuild, socket])

  let colunas = []
  if (linhas.length > 0) colunas = Object.keys(linhas[0])

  // Resumo embaixo da tabela, quando faz sentido somar.
  let resumo = null
  if (linhas.length > 0 && colunas.includes('subtotal')) {
    resumo = 'Total da build: ' + reais(linhas.reduce((soma, l) => soma + Number(l.subtotal), 0))
  } else if (linhas.length > 0 && colunas.includes('valor_total')) {
    resumo = linhas.length + ' builds · ' + reais(linhas.reduce((soma, l) => soma + Number(l.valor_total), 0)) + ' no período'
  }

  const campo = 'rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white'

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

      <section className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="font-semibold">{atual.pergunta}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <code className="rounded bg-zinc-950 px-2 py-1 text-zinc-400">GET /relatorios{atual.caminho.split('?')[0]}</code>
          {atual.sql.map((s) => (
            <span key={s} className="rounded-full border border-violet-800 px-2 py-0.5 text-violet-300">{s}</span>
          ))}
        </div>

        {(escolhido === 'periodo' || escolhido === 'build' || escolhido === 'plataforma') && (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            {escolhido === 'periodo' && (
              <>
                <label className="flex flex-col gap-1 text-xs text-zinc-400">De
                  <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} />
                </label>
                <label className="flex flex-col gap-1 text-xs text-zinc-400">Até
                  <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className={campo} />
                </label>
                <button onClick={() => gerar()} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">
                  Gerar relatório
                </button>
              </>
            )}
            {escolhido === 'build' && (
              <label className="flex flex-col gap-1 text-xs text-zinc-400">Build
                <select value={idBuild} onChange={(e) => setIdBuild(e.target.value)} className={campo}>
                  {builds.map((b) => <option key={b.id_build} value={b.id_build}>{b.nome}</option>)}
                </select>
              </label>
            )}
            {escolhido === 'plataforma' && (
              <label className="flex flex-col gap-1 text-xs text-zinc-400">Plataforma
                <select value={socket} onChange={(e) => setSocket(e.target.value)} className={campo}>
                  {plataformas.map((p) => <option key={p.id_plataforma} value={p.socket}>{p.nome} ({p.tipo_ram})</option>)}
                </select>
              </label>
            )}
          </div>
        )}
      </section>

      {carregando && <p className="mt-4 text-sm text-zinc-500">Consultando o banco…</p>}
      {mensagem !== '' && <p className="mt-4 text-sm text-zinc-300">{mensagem}</p>}

      {linhas.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-xs text-zinc-400">
              <tr>
                {colunas.map((c) => (
                  <th key={c} className={'whitespace-nowrap px-3 py-2 font-semibold' + (NUMEROS.includes(c) ? ' text-right' : '')}>
                    {ROTULOS[c] || c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha, i) => (
                <tr key={i} className="border-t border-zinc-800 hover:bg-zinc-900/60">
                  {colunas.map((c) => {
                    if (c === 'situacao') {
                      const ok = linha[c] === 'Compatível'
                      return (
                        <td key={c} className="px-3 py-2">
                          <span className={'rounded-full px-2 py-0.5 text-xs ' +
                            (ok ? 'bg-green-950 text-green-300' : 'bg-red-950 text-red-300')}>
                            {ok ? '✓ ' : '✗ '}{linha[c]}
                          </span>
                        </td>
                      )
                    }
                    return (
                      <td key={c} className={'px-3 py-2' +
                        (NUMEROS.includes(c) ? ' whitespace-nowrap text-right tabular-nums' : '') +
                        (c === 'id_build' ? ' text-zinc-500' : '')}>
                        {formatar(c, linha[c])}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {resumo && (
            <p className="border-t border-zinc-800 bg-zinc-900 px-3 py-2 text-right text-sm font-semibold">{resumo}</p>
          )}
        </div>
      )}
    </main>
  )
}
