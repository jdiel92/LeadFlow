function limparTelefone(telefone) {
  if (!telefone) {
    return ''
  }

  return String(telefone).replace(/\D/g, '')
}

function validarLead(dados) {
  if (!dados) {
    return {
      valido: false,
      erro: 'Lead não informado.'
    }
  }

  if (!dados.nome || dados.nome.trim() === '') {
    return {
      valido: false,
      erro: 'Lead sem nome.'
    }
  }

  const whatsapp = limparTelefone(dados.whatsapp)

  if (whatsapp.length < 10 || whatsapp.length > 11) {
    return {
      valido: false,
      erro: 'WhatsApp do lead inválido.'
    }
  }

  return {
    valido: true
  }
}

export function criarLead(dados) {
  const validacao = validarLead(dados)

  if (!validacao.valido) {
    return {
      sucesso: false,
      erro: validacao.erro
    }
  }

  const agora = new Date()

  const lead = {
    clienteNome: dados.nome.trim(),

    clienteWhatsapp: limparTelefone(
      dados.whatsapp
    ),

    veiculo: dados.veiculo?.trim() || 'Não informado',

    origem: dados.origem || 'Outro',

    dataHora: agora.toLocaleString('pt-BR'),

    dataOriginal: agora.toISOString()
  }

  return {
    sucesso: true,
    lead
  }
}