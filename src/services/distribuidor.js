export function escolherProximoVendedor(
  vendedores,
  posicaoAtual
) {
  const vendedoresAtivos = vendedores.filter(
    (vendedor) => vendedor.ativo
  )

  if (vendedoresAtivos.length === 0) {
    return {
      vendedor: null,
      proximaPosicao: 0
    }
  }

  const posicaoSegura =
    posicaoAtual < vendedoresAtivos.length
      ? posicaoAtual
      : 0

  const vendedor = vendedoresAtivos[posicaoSegura]

  const proximaPosicao =
    posicaoSegura === vendedoresAtivos.length - 1
      ? 0
      : posicaoSegura + 1

  return {
    vendedor,
    proximaPosicao
  }
}