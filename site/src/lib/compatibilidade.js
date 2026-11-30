export function potenciaRecomendada(build) {
  let consumo = 100
  if (build.cpu && build.cpu.consumo) consumo = consumo + build.cpu.consumo
  if (build.gpu && build.gpu.consumo) consumo = consumo + build.gpu.consumo
  return Math.round(consumo * 1.3)
}

export function problemasDaBuild(build) {
  const problemas = []

  if (build.cpu && build.placa && build.cpu.soquete !== build.placa.soquete) {
    problemas.push({
      categorias: ['cpu', 'placa'],
      mensagem: 'O processador é ' + build.cpu.soquete + ', mas a placa-mãe é ' + build.placa.soquete + '.',
    })
  }

  if (build.ram && build.placa && build.ram.memoria !== build.placa.memoria) {
    problemas.push({
      categorias: ['ram', 'placa'],
      mensagem: 'A memória é ' + build.ram.memoria + ', mas a placa-mãe só aceita ' + build.placa.memoria + '.',
    })
  }

  if (build.fonte && build.fonte.potencia < potenciaRecomendada(build)) {
    problemas.push({
      categorias: ['fonte'],
      mensagem: 'A fonte tem ' + build.fonte.potencia + 'W, mas esta build precisa de ' + potenciaRecomendada(build) + 'W.',
    })
  }

  return problemas
}

export function problemasDoProduto(build, produto) {
  const buildDeTeste = { ...build }
  buildDeTeste[produto.categoria] = produto

  const problemas = problemasDaBuild(buildDeTeste)
  return problemas.filter((problema) => problema.categorias.includes(produto.categoria))
}

export function detalhesTecnicos(produto) {
  const partes = []
  if (produto.soquete) partes.push(produto.soquete)
  if (produto.memoria) partes.push(produto.memoria)
  if (produto.consumo) partes.push('consome ' + produto.consumo + 'W')
  if (produto.potencia) partes.push(produto.potencia + 'W')
  return partes.join(' · ')
}
