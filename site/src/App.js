import { useState } from 'react'
import Montar from './components/Montar'
import Admin from './components/Admin'
import Relatorios from './components/Relatorios'

export default function App() {
  const [tela, setTela] = useState('inicio')
  const [build, setBuild] = useState({})

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-white">
      <header className="flex items-center justify-between px-8 py-4 border-b border-zinc-800">
        <h1 className="text-xl font-bold">
          <span className="text-violet-500">PC</span>
        </h1>
        <nav className="flex gap-6 text-zinc-400">
          <button onClick={() => setTela('inicio')} className="hover:text-white">Início</button>
          <button onClick={() => setTela('montar')} className="hover:text-white">Montar PC</button>
          <button onClick={() => setTela('relatorios')} className="hover:text-white">Relatórios</button>
          <button onClick={() => setTela('admin')} className="hover:text-white">Administração</button>
        </nav>
      </header>

      {tela === 'inicio' && (
        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto py-32 text-center">
          <h2 className="text-5xl font-bold">Monte o seu PC</h2>
          <p className="mt-4 text-zinc-400">Escolha cada peça e veja como elas se encaixam para montar o seu computador ideal.</p>
          <button onClick={() => setTela('montar')} className="mt-8 rounded-lg bg-violet-600 px-6 py-3 font-semibold hover:bg-violet-500">
            Começar build
          </button>
        </main>
      )}

      {tela === 'montar' && <Montar build={build} setBuild={setBuild} />}
      {tela === 'relatorios' && <Relatorios />}
      {tela === 'admin' && <Admin />}
    </div>
  )
}
