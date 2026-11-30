import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'

const PECAS = [
  { categoria: 'gpu',           textos: ['tarjeta grafica', 'grafica 1', 'grafica 2', 'internos grafica', 'conectores pantallas'] },
  { categoria: 'cpu',           textos: ['procesador', 'refrigeraci'] },
  { categoria: 'ram',           textos: ['memoria'] },
  { categoria: 'fonte',         textos: ['fuente de alimentaci'] },
  { categoria: 'placa',         textos: ['placa base sin'] },
  { categoria: 'armazenamento', textos: ['caja de 3 baldas'] },
  { categoria: 'gabinete',      textos: ['caja sin', 'barrera'] },
]

function categoriaDaPeca(nome) {
  const nomeLimpo = nome.toLowerCase().replaceAll('_', ' ')
  for (const peca of PECAS) {
    for (const texto of peca.textos) {
      if (nomeLimpo.includes(texto)) return peca.categoria
    }
  }
  return null
}

const COR_HOVER = '#444444'
const COR_ESCOLHIDA = '#15803d'
const COR_PROBLEMA = '#b91c1c'
const COR_SELECIONADA = '#6d28d9'

export default function ModeloPC({ hover, setHover, selecionada, escolhidas, comProblema, onClicarPeca }) {
  const { scene } = useGLTF('/models/pc_gamer.glb')

  useEffect(() => {
    scene.traverse((obj) => {
      if (!obj.isMesh || obj.userData.preparado) return

      obj.material = obj.material.clone()

      obj.userData.brilhoOriginal = obj.material.emissive.clone()
      obj.userData.texturaOriginal = obj.material.emissiveMap

      obj.userData.categoria = categoriaDaPeca(obj.name)

      if (obj.name.toLowerCase().includes('cristal')) {
        obj.raycast = () => null
      }

      obj.userData.preparado = true
    })
  }, [scene])

  useEffect(() => {
    scene.traverse((obj) => {
      if (!obj.isMesh) return

      const categoria = obj.userData.categoria
      let cor = null
      if (categoria !== null) {
        if (escolhidas.includes(categoria)) cor = COR_ESCOLHIDA
        if (comProblema.includes(categoria)) cor = COR_PROBLEMA
        if (categoria === hover) cor = COR_HOVER
        if (categoria === selecionada) cor = COR_SELECIONADA
      }

      if (cor === null) {
        obj.material.emissive.copy(obj.userData.brilhoOriginal)
        obj.material.emissiveMap = obj.userData.texturaOriginal
      } else {
        obj.material.emissive.set(cor)
        obj.material.emissiveMap = null
      }
      obj.material.needsUpdate = true
    })
  }, [scene, hover, selecionada, escolhidas, comProblema])

  return (
    <primitive
      object={scene}
      onPointerMove={(e) => {
        e.stopPropagation()
        setHover(e.object.userData.categoria)
      }}
      onPointerOut={() => setHover(null)}
      onClick={(e) => {
        e.stopPropagation()
        const categoria = e.object.userData.categoria
        if (categoria !== null) onClicarPeca(categoria)
      }}
    />
  )
}
