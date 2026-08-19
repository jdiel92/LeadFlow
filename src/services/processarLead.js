import { criarLead } from './leadService'
import { escolherProximoVendedor } from './distribuidor'

export function processarLead({
  dadosLead,
  vendedores,
  proximo,
  historico
}) {
  // 1. Valida e padroniza o lead
  const resultadoLead = criarLead(dadosLead)

  if (!resultadoLead.sucesso) {
    return {
      sucesso: false,
      erro: resultadoLead.erro
    }
  }

  // 2. Escolhe o vendedor
  const resultadoDistribuicao = escolherProximoVendedor(
    vendedores,
    proximo
  )

  if (!resultadoDistribuicao.vendedor) {
    return {
      sucesso: false,
      erro: 'Nenhum vendedor ativo.'
    }
  }

  // 3. Descobre o próximo ID
  const maiorId = historico.reduce(
    (maior, lead) =>
      Math.max(maior, Number(lead.id) || 0),
    0
  )

  const idLead = maiorId + 1

  // 4. Monta o registro final
  const novoRegistro = {
    id: idLead,

    ...resultadoLead.lead,

    vendedor: resultadoDistribuicao.vendedor.nome
  }

  // 5. Retorna tudo pronto
  return {
    sucesso: true,

    lead: novoRegistro,

    vendedor: resultadoDistribuicao.vendedor,

    proximaPosicao:
      resultadoDistribuicao.proximaPosicao
  }
}