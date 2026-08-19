const express = require('express')
const cors = require('cors')
const Database = require('better-sqlite3')

const app = express()

app.use(cors())
app.use(express.json())

const db = new Database('leadflow.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS vendedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    whatsapp TEXT NOT NULL UNIQUE,
    ativo INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    veiculo TEXT,
    origem TEXT NOT NULL,
    vendedor_id INTEGER,
    data_criacao TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS configuracoes (
    chave TEXT PRIMARY KEY,
    valor INTEGER NOT NULL
  );

  INSERT OR IGNORE INTO configuracoes (
    chave,
    valor
  )
  VALUES (
    'fila_proximo',
    0
  );
`)

const colunasLeads = db
  .prepare(`PRAGMA table_info(leads)`)
  .all()

const temVendedorNome = colunasLeads.some(
  (coluna) => coluna.name === 'vendedor_nome'
)

if (!temVendedorNome) {
  db.exec(`
    ALTER TABLE leads
    ADD COLUMN vendedor_nome TEXT
  `)
}

/* TESTE */

app.get('/', (req, res) => {
  res.json({
    sistema: 'LeadFlow',
    status: 'Backend funcionando'
  })
})

/* VENDEDORES */

app.get('/vendedores', (req, res) => {
  try {
    const vendedores = db
      .prepare(`
        SELECT id, nome, whatsapp, ativo
        FROM vendedores
        ORDER BY id ASC
      `)
      .all()

    res.json(
      vendedores.map((vendedor) => ({
        ...vendedor,
        ativo: Boolean(vendedor.ativo)
      }))
    )
  } catch (erro) {
    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao buscar vendedores.'
    })
  }
})

app.post('/vendedores', (req, res) => {
  try {
    const { nome, whatsapp } = req.body

    if (!nome || nome.trim() === '') {
      return res.status(400).json({
        erro: 'Nome obrigatório.'
      })
    }

    const telefone = String(whatsapp || '').replace(/\D/g, '')

    if (telefone.length < 10 || telefone.length > 11) {
      return res.status(400).json({
        erro: 'WhatsApp inválido.'
      })
    }

    const resultado = db
      .prepare(`
        INSERT INTO vendedores (
          nome,
          whatsapp,
          ativo
        )
        VALUES (?, ?, 1)
      `)
      .run(nome.trim(), telefone)

    const vendedor = db
      .prepare(`
        SELECT id, nome, whatsapp, ativo
        FROM vendedores
        WHERE id = ?
      `)
      .get(resultado.lastInsertRowid)

    res.status(201).json({
      ...vendedor,
      ativo: Boolean(vendedor.ativo)
    })
  } catch (erro) {
    if (String(erro.message).includes('UNIQUE')) {
      return res.status(409).json({
        erro: 'Este WhatsApp já está cadastrado.'
      })
    }

    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao cadastrar vendedor.'
    })
  }
})

app.put('/vendedores/:id', (req, res) => {
  try {
    const id = Number(req.params.id)
    const { nome, whatsapp } = req.body

    const telefone = String(whatsapp || '').replace(/\D/g, '')

    if (!nome || nome.trim() === '') {
      return res.status(400).json({
        erro: 'Nome obrigatório.'
      })
    }

    if (telefone.length < 10 || telefone.length > 11) {
      return res.status(400).json({
        erro: 'WhatsApp inválido.'
      })
    }

    const resultado = db
      .prepare(`
        UPDATE vendedores
        SET nome = ?, whatsapp = ?
        WHERE id = ?
      `)
      .run(nome.trim(), telefone, id)

    if (resultado.changes === 0) {
      return res.status(404).json({
        erro: 'Vendedor não encontrado.'
      })
    }

    const vendedor = db
      .prepare(`
        SELECT id, nome, whatsapp, ativo
        FROM vendedores
        WHERE id = ?
      `)
      .get(id)

    res.json({
      ...vendedor,
      ativo: Boolean(vendedor.ativo)
    })
  } catch (erro) {
    if (String(erro.message).includes('UNIQUE')) {
      return res.status(409).json({
        erro: 'Este WhatsApp já está cadastrado.'
      })
    }

    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao editar vendedor.'
    })
  }
})

app.patch('/vendedores/:id/status', (req, res) => {
  try {
    const id = Number(req.params.id)
    const { ativo } = req.body

    const resultado = db
      .prepare(`
        UPDATE vendedores
        SET ativo = ?
        WHERE id = ?
      `)
      .run(ativo ? 1 : 0, id)

    if (resultado.changes === 0) {
      return res.status(404).json({
        erro: 'Vendedor não encontrado.'
      })
    }

    db.prepare(`
      UPDATE configuracoes
      SET valor = 0
      WHERE chave = 'fila_proximo'
    `).run()

    const vendedor = db
      .prepare(`
        SELECT id, nome, whatsapp, ativo
        FROM vendedores
        WHERE id = ?
      `)
      .get(id)

    res.json({
      ...vendedor,
      ativo: Boolean(vendedor.ativo)
    })
  } catch (erro) {
    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao alterar status.'
    })
  }
})

app.delete('/vendedores/:id', (req, res) => {
  try {
    const id = Number(req.params.id)

    const resultado = db
      .prepare(`
        DELETE FROM vendedores
        WHERE id = ?
      `)
      .run(id)

    if (resultado.changes === 0) {
      return res.status(404).json({
        erro: 'Vendedor não encontrado.'
      })
    }

    db.prepare(`
      UPDATE configuracoes
      SET valor = 0
      WHERE chave = 'fila_proximo'
    `).run()

    res.json({
      sucesso: true
    })
  } catch (erro) {
    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao excluir vendedor.'
    })
  }
})

/* FILA */

function obterFila() {
  const vendedores = db
    .prepare(`
      SELECT id, nome, whatsapp
      FROM vendedores
      WHERE ativo = 1
      ORDER BY id ASC
    `)
    .all()

  if (vendedores.length === 0) {
    return {
      vendedores,
      posicao: 0,
      proximoVendedor: null
    }
  }

  const configuracao = db
    .prepare(`
      SELECT valor
      FROM configuracoes
      WHERE chave = 'fila_proximo'
    `)
    .get()

  let posicao = configuracao
    ? Number(configuracao.valor)
    : 0

  if (posicao < 0 || posicao >= vendedores.length) {
    posicao = 0
  }

  return {
    vendedores,
    posicao,
    proximoVendedor: vendedores[posicao]
  }
}

app.get('/fila', (req, res) => {
  try {
    const fila = obterFila()

    res.json({
      proximoVendedor: fila.proximoVendedor
    })
  } catch (erro) {
    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao consultar fila.'
    })
  }
})

/* LEADS */

app.get('/leads', (req, res) => {
  try {
    const leads = db
      .prepare(`
        SELECT
          id,
          nome AS clienteNome,
          whatsapp AS clienteWhatsapp,
          veiculo,
          origem,
          vendedor_nome AS vendedor,
          data_criacao AS dataOriginal
        FROM leads
        ORDER BY datetime(data_criacao) DESC, id DESC
      `)
      .all()

    const resultado = leads.map((lead) => ({
      ...lead,
      vendedor:
        lead.vendedor || 'Vendedor não identificado',

      dataHora: new Date(
        lead.dataOriginal
      ).toLocaleString('pt-BR')
    }))

    res.json(resultado)
  } catch (erro) {
    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao buscar leads.'
    })
  }
})

const distribuirLeadTransaction = db.transaction(
  (dadosLead) => {
    const fila = obterFila()

    if (!fila.proximoVendedor) {
      throw new Error('Nenhum vendedor ativo.')
    }

    const vendedor = fila.proximoVendedor
    const agora = new Date().toISOString()

    const resultado = db
      .prepare(`
        INSERT INTO leads (
          nome,
          whatsapp,
          veiculo,
          origem,
          vendedor_id,
          vendedor_nome,
          data_criacao
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        dadosLead.nome,
        dadosLead.whatsapp,
        dadosLead.veiculo,
        dadosLead.origem,
        vendedor.id,
        vendedor.nome,
        agora
      )

    const proximaPosicao =
      fila.posicao === fila.vendedores.length - 1
        ? 0
        : fila.posicao + 1

    db.prepare(`
      UPDATE configuracoes
      SET valor = ?
      WHERE chave = 'fila_proximo'
    `).run(proximaPosicao)

    const proximoVendedor =
      fila.vendedores[proximaPosicao] || null

    return {
      lead: {
        id: Number(resultado.lastInsertRowid),
        clienteNome: dadosLead.nome,
        clienteWhatsapp: dadosLead.whatsapp,
        veiculo: dadosLead.veiculo,
        origem: dadosLead.origem,
        vendedor: vendedor.nome,
        dataOriginal: agora,
        dataHora: new Date(agora).toLocaleString('pt-BR')
      },

      vendedor,
      proximoVendedor
    }
  }
)

app.post('/leads', (req, res) => {
  try {
    const {
      nome,
      whatsapp,
      veiculo,
      origem
    } = req.body

    if (!nome || nome.trim() === '') {
      return res.status(400).json({
        erro: 'Nome do cliente obrigatório.'
      })
    }

    const telefone = String(whatsapp || '').replace(/\D/g, '')

    if (telefone.length < 10 || telefone.length > 11) {
      return res.status(400).json({
        erro: 'WhatsApp do cliente inválido.'
      })
    }

    const dadosLead = {
      nome: nome.trim(),
      whatsapp: telefone,
      veiculo: veiculo?.trim() || 'Não informado',
      origem: origem || 'Outro'
    }

    const resultado =
      distribuirLeadTransaction(dadosLead)

    res.status(201).json(resultado)
  } catch (erro) {
    if (erro.message === 'Nenhum vendedor ativo.') {
      return res.status(409).json({
        erro: erro.message
      })
    }

    console.error(erro)

    res.status(500).json({
      erro: 'Erro ao processar lead.'
    })
  }
})

const PORTA = 3001

app.listen(PORTA, () => {
  console.log(`LeadFlow rodando na porta ${PORTA}`)
})