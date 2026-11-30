import { categorias, produtos } from '../data/catalogo'

export default function Catalogo() {
  return (
    <section className="px-8 py-12">
      <h2 className="text-3xl font-bold mb-8">Catálogo</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {produtos.map((produto) => (
          <div key={produto.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-violet-400">
              {categorias.find((c) => c.id === produto.categoria).nome}
            </p>
            <h3 className="mt-1 font-semibold">{produto.marca} {produto.nome}</h3>
            <p className="mt-4 text-xl font-bold">
              {produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
