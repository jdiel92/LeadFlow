const API_URL = 'http://localhost:3001'

async function tratarResposta(resposta) {
  const dados = await resposta.json()

  if (!resposta.ok) {
    throw new Error(
      dados.erro ||
      'Erro na operação.'
    )
  }

  return dados
}

/* VENDEDORES */

export async function buscarVendedores() {
  const resposta = await fetch(
    `${API_URL}/vendedores`
  )

  return tratarResposta(resposta)
}

export async function cadastrarVendedorAPI(
  nome,
  whatsapp
) {
  const resposta = await fetch(
    `${API_URL}/vendedores`,
    {
      method: 'POST',

      headers: {
        'Content-Type':
          'application/json'
      },

      body: JSON.stringify({
        nome,
        whatsapp
      })
    }
  )

  return tratarResposta(resposta)
}

export async function editarVendedorAPI(
  id,
  nome,
  whatsapp
) {
  const resposta = await fetch(
    `${API_URL}/vendedores/${id}`,
    {
      method: 'PUT',

      headers: {
        'Content-Type':
          'application/json'
      },

      body: JSON.stringify({
        nome,
        whatsapp
      })
    }
  )

  return tratarResposta(resposta)
}

export async function alterarStatusVendedorAPI(
  id,
  ativo
) {
  const resposta = await fetch(
    `${API_URL}/vendedores/${id}/status`,
    {
      method: 'PATCH',

      headers: {
        'Content-Type':
          'application/json'
      },

      body: JSON.stringify({
        ativo
      })
    }
  )

  return tratarResposta(resposta)
}

export async function excluirVendedorAPI(
  id
) {
  const resposta = await fetch(
    `${API_URL}/vendedores/${id}`,
    {
      method: 'DELETE'
    }
  )

  return tratarResposta(resposta)
}

/* FILA */

export async function buscarFila() {
  const resposta = await fetch(
    `${API_URL}/fila`
  )

  return tratarResposta(resposta)
}

/* LEADS */

export async function buscarLeads() {
  const resposta = await fetch(
    `${API_URL}/leads`
  )

  return tratarResposta(resposta)
}

export async function processarLeadAPI(
  dadosLead
) {
  const resposta = await fetch(
    `${API_URL}/leads`,
    {
      method: 'POST',

      headers: {
        'Content-Type':
          'application/json'
      },

      body: JSON.stringify(
        dadosLead
      )
    }
  )

  return tratarResposta(resposta)
}