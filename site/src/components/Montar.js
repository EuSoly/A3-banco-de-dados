import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Bounds, Center, Environment, Lightformer } from '@react-three/drei'
import ModeloPC from './ModeloPC'
import Painel from './Painel'
import { problemasDaBuild } from '../lib/compatibilidade'
import { buscarProdutos } from '../lib/banco'
import { produtos as produtosDeTeste } from '../data/catalogo'

export default function Montar({ build, setBuild }) {
  const [hover, setHover] = useState(null)
  const [selecionada, setSelecionada] = useState(null)
  const [produtos, setProdutos] = useState(produtosDeTeste)
  const [origem, setOrigem] = useState('teste')

  useEffect(() => {
    buscarProdutos()
      .then((produtosDoBanco) => {
        setProdutos(produtosDoBanco)
        setOrigem('banco')
      })
      .catch((erro) => {
        console.log('Usando produtos de teste:', erro.message)
      })
  }, [])

  const comProblema = []
  for (const problema of problemasDaBuild(build)) {
    for (const categoria of problema.categorias) {
      comProblema.push(categoria)
    }
  }

  useEffect(() => {
    if (hover) {
      document.body.style.cursor = 'pointer'
    } else {
      document.body.style.cursor = 'auto'
    }
  }, [hover])

  function escolherProduto(produto) {
    const nova = { ...build }
    nova[produto.categoria] = produto
    setBuild(nova)
  }

  function removerProduto(categoria) {
    const nova = { ...build }
    delete nova[categoria]
    setBuild(nova)
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="relative flex-1">
        <Canvas camera={{ position: [6, 2, -3], fov: 45 }}>
          <ambientLight intensity={2} />
          <directionalLight position={[5, 5, 5]} intensity={3} />
          <directionalLight position={[-5, 3, -5]} intensity={2} />

          <Environment>
            <Lightformer intensity={3} position={[0, 5, 9]} scale={[10, 10, 1]} />
            <Lightformer intensity={3} position={[0, 5, -9]} scale={[10, 10, 1]} />
          </Environment>

          <Suspense fallback={null}>
            <Bounds fit margin={1.2}>
              <Center>
                <ModeloPC
                  hover={hover}
                  setHover={setHover}
                  selecionada={selecionada}
                  escolhidas={Object.keys(build)}
                  comProblema={comProblema}
                  onClicarPeca={setSelecionada}
                />
              </Center>
            </Bounds>
          </Suspense>

          <OrbitControls makeDefault />
        </Canvas>

        <p className="absolute bottom-3 left-4 text-xs text-zinc-500">
          Modelo 3D: "Pc Gamer" por Bee.Lucas (CC BY 4.0)
        </p>
        <p className="absolute top-3 left-4 text-xs text-zinc-500">
          {origem === 'banco' && '● Produtos do banco de dados'}
          {origem === 'teste' && '○ Produtos de teste (API indisponível)'}
        </p>
      </div>

      <Painel
        selecionada={selecionada}
        setSelecionada={setSelecionada}
        build={build}
        produtos={produtos}
        origem={origem}
        comProblema={comProblema}
        escolherProduto={escolherProduto}
        removerProduto={removerProduto}
      />
    </div>
  )
}
