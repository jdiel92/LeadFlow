import { useEffect, useState } from 'react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import ResumoLeads from './components/ResumoLeads'

import {
  buscarVendedores,
  cadastrarVendedorAPI,
  editarVendedorAPI,
  alterarStatusVendedorAPI,
  excluirVendedorAPI,
  buscarFila,
  buscarLeads,
  processarLeadAPI
} from './services/api'

function Dashboard() {
  const [vendedores, setVendedores] =
    useState([])

  const [historico, setHistorico] =
    useState([])

  const [
    proximoVendedor,
    setProximoVendedor
  ] = useState(null)

  const [nome, setNome] =
    useState('')

  const [whatsapp, setWhatsapp] =
    useState('')

  const [
    erroCadastro,
    setErroCadastro
  ] = useState('')

  const [
    vendedorEditando,
    setVendedorEditando
  ] = useState(null)

  const [origem, setOrigem] =
    useState('Facebook')

  const [
    periodoGrafico,
    setPeriodoGrafico
  ] = useState('dia')

  const [buscaLead, setBuscaLead] =
    useState('')

  const [
    paginaAtual,
    setPaginaAtual
  ] = useState(1)

  const [
    ultimoLead,
    setUltimoLead
  ] = useState(
    'Nenhum lead distribuído ainda.'
  )

  const leadsPorPagina = 10

  useEffect(() => {
    async function carregarSistema() {
      try {
        const [
          vendedoresBanco,
          leadsBanco,
          filaBanco
        ] = await Promise.all([
          buscarVendedores(),
          buscarLeads(),
          buscarFila()
        ])

        setVendedores(
          vendedoresBanco
        )

        setHistorico(
          leadsBanco
        )

        setProximoVendedor(
          filaBanco.proximoVendedor
        )
      } catch (erro) {
        console.error(erro)

        setErroCadastro(
          'Não foi possível carregar os dados.'
        )
      }
    }

    carregarSistema()
  }, [])

  const vendedoresAtivos =
    vendedores.filter(
      (vendedor) =>
        vendedor.ativo
    )

  const totalLeads =
    historico.length

  const totalFacebook =
    historico.filter(
      (lead) =>
        lead.origem ===
        'Facebook'
    ).length

  const totalInstagram =
    historico.filter(
      (lead) =>
        lead.origem ===
        'Instagram'
    ).length

  const totalOutros =
    historico.filter(
      (lead) =>
        lead.origem ===
        'Outro'
    ).length

  function formatarTelefone(
    numero
  ) {
    if (!numero) return '-'

    const numeros = String(
      numero
    ).replace(/\D/g, '')

    if (numeros.length === 11) {
      return `(${numeros.slice(
        0,
        2
      )}) ${numeros.slice(
        2,
        7
      )}-${numeros.slice(7)}`
    }

    if (numeros.length === 10) {
      return `(${numeros.slice(
        0,
        2
      )}) ${numeros.slice(
        2,
        6
      )}-${numeros.slice(6)}`
    }

    return numero
  }

  function alterarWhatsapp(
    event
  ) {
    const somenteNumeros =
      event.target.value.replace(
        /\D/g,
        ''
      )

    setWhatsapp(
      somenteNumeros
    )

    setErroCadastro('')
  }

  function limparFormulario() {
    setNome('')
    setWhatsapp('')
    setErroCadastro('')
    setVendedorEditando(null)
  }

  async function atualizarFila() {
    const fila =
      await buscarFila()

    setProximoVendedor(
      fila.proximoVendedor
    )
  }

  async function cadastrarVendedor(
    event
  ) {
    event.preventDefault()

    const nomeLimpo =
      nome.trim()

    if (nomeLimpo === '') {
      setErroCadastro(
        'Digite o nome do vendedor.'
      )

      return
    }

    if (
      whatsapp.length < 10 ||
      whatsapp.length > 11
    ) {
      setErroCadastro(
        'Digite um telefone válido com DDD.'
      )

      return
    }

    try {
      if (
        vendedorEditando !== null
      ) {
        const vendedor =
          vendedores[
            vendedorEditando
          ]

        const atualizado =
          await editarVendedorAPI(
            vendedor.id,
            nomeLimpo,
            whatsapp
          )

        setVendedores(
          (lista) =>
            lista.map(
              (item) =>
                item.id ===
                atualizado.id
                  ? atualizado
                  : item
            )
        )

        limparFormulario()

        await atualizarFila()

        return
      }

      const novoVendedor =
        await cadastrarVendedorAPI(
          nomeLimpo,
          whatsapp
        )

      setVendedores(
        (lista) => [
          ...lista,
          novoVendedor
        ]
      )

      limparFormulario()

      await atualizarFila()
    } catch (erro) {
      setErroCadastro(
        erro.message
      )
    }
  }

  function editarVendedor(
    index
  ) {
    const vendedor =
      vendedores[index]

    setNome(
      vendedor.nome
    )

    setWhatsapp(
      vendedor.whatsapp
    )

    setVendedorEditando(
      index
    )

    setErroCadastro('')
  }

  function cancelarEdicao() {
    limparFormulario()
  }

  async function alternarStatus(
    index
  ) {
    try {
      const vendedor =
        vendedores[index]

      const atualizado =
        await alterarStatusVendedorAPI(
          vendedor.id,
          !vendedor.ativo
        )

      setVendedores(
        (lista) =>
          lista.map(
            (item) =>
              item.id ===
              atualizado.id
                ? atualizado
                : item
          )
      )

      await atualizarFila()
    } catch (erro) {
      setErroCadastro(
        erro.message
      )
    }
  }

  async function excluirVendedor(
    index
  ) {
    const vendedor =
      vendedores[index]

    const confirmar =
      window.confirm(
        `Deseja realmente excluir ${vendedor.nome}?`
      )

    if (!confirmar) return

    try {
      await excluirVendedorAPI(
        vendedor.id
      )

      setVendedores(
        (lista) =>
          lista.filter(
            (item) =>
              item.id !==
              vendedor.id
          )
      )

      if (
        vendedorEditando === index
      ) {
        limparFormulario()
      }

      await atualizarFila()
    } catch (erro) {
      setErroCadastro(
        erro.message
      )
    }
  }

  function gerarClienteTeste() {
    const proximoNumero =
      historico.length + 1

    const nomes = [
      'João Silva',
      'Maria Oliveira',
      'Pedro Santos',
      'Ana Souza',
      'Lucas Ferreira',
      'Carla Rodrigues',
      'Rafael Martins',
      'Juliana Costa',
      'Bruno Almeida',
      'Fernanda Lima'
    ]

    const nomeCliente =
      nomes[
        (proximoNumero - 1) %
          nomes.length
      ]

    const numero =
      `51999${String(
        proximoNumero
      )
        .padStart(2, '0')
        .slice(-2)}${String(
        1000 +
          proximoNumero
      ).slice(-4)}`

    return {
      nome: nomeCliente,
      whatsapp: numero,
      veiculo:
        'Veículo de teste',
      origem
    }
  }

  async function distribuirLead() {
    try {
      const clienteTeste =
        gerarClienteTeste()

      const resultado =
        await processarLeadAPI(
          clienteTeste
        )

      setHistorico(
        (lista) => [
          resultado.lead,
          ...lista
        ]
      )

      setProximoVendedor(
        resultado.proximoVendedor
      )

      setPaginaAtual(1)

      setUltimoLead(
        `Lead #${String(
          resultado.lead.id
        ).padStart(
          4,
          '0'
        )} - ${
          resultado.lead
            .clienteNome
        } enviado para ${
          resultado.vendedor.nome
        }`
      )
    } catch (erro) {
      setUltimoLead(
        erro.message
      )
    }
  }

  function classeOrigem(
    origemLead
  ) {
    if (
      origemLead ===
      'Facebook'
    ) {
      return 'origem-facebook'
    }

    if (
      origemLead ===
      'Instagram'
    ) {
      return 'origem-instagram'
    }

    return 'origem-outro'
  }

  function contarLeadsVendedor(
    nomeVendedor
  ) {
    return historico.filter(
      (lead) =>
        lead.vendedor ===
        nomeVendedor
    ).length
  }

  function gerarDadosGrafico() {
    const grupos = {}

    historico.forEach(
      (lead) => {
        const data =
          new Date(
            lead.dataOriginal
          )

        if (
          Number.isNaN(
            data.getTime()
          )
        ) {
          return
        }

        let periodo

        if (
          periodoGrafico ===
          'dia'
        ) {
          periodo =
            `${String(
              data.getHours()
            ).padStart(
              2,
              '0'
            )}h`
        } else if (
          periodoGrafico ===
          'semana'
        ) {
          periodo =
            data.toLocaleDateString(
              'pt-BR',
              {
                weekday:
                  'short'
              }
            )
        } else if (
          periodoGrafico ===
          'mes'
        ) {
          periodo =
            String(
              data.getDate()
            ).padStart(
              2,
              '0'
            )
        } else {
          periodo =
            data.toLocaleDateString(
              'pt-BR',
              {
                month:
                  'short'
              }
            )
        }

        if (
          !grupos[periodo]
        ) {
          grupos[periodo] = {
            periodo,
            Facebook: 0,
            Instagram: 0,
            Outro: 0
          }
        }

        if (
          grupos[periodo][
            lead.origem
          ] !== undefined
        ) {
          grupos[periodo][
            lead.origem
          ] += 1
        }
      }
    )

    return Object.values(
      grupos
    )
  }

  const dadosGrafico =
    gerarDadosGrafico()

  const buscaNormalizada =
    buscaLead
      .toLowerCase()
      .trim()

  const historicoFiltrado =
    historico
      .filter((lead) => {
        if (
          buscaNormalizada ===
          ''
        ) {
          return true
        }

        const id =
          String(
            lead.id
          ).padStart(
            4,
            '0'
          )

        const cliente =
          lead.clienteNome ||
          ''

        const telefone =
          lead.clienteWhatsapp ||
          ''

        const vendedor =
          lead.vendedor ||
          ''

        const origemLead =
          lead.origem || ''

        const numeros =
          buscaLead.replace(
            /\D/g,
            ''
          )

        return (
          id.includes(
            buscaNormalizada.replace(
              '#',
              ''
            )
          ) ||
          cliente
            .toLowerCase()
            .includes(
              buscaNormalizada
            ) ||
          telefone.includes(
            numeros
          ) ||
          vendedor
            .toLowerCase()
            .includes(
              buscaNormalizada
            ) ||
          origemLead
            .toLowerCase()
            .includes(
              buscaNormalizada
            )
        )
      })
      .sort(
        (a, b) =>
          new Date(
            b.dataOriginal
          ).getTime() -
          new Date(
            a.dataOriginal
          ).getTime()
      )

  const totalPaginas =
    Math.ceil(
      historicoFiltrado.length /
        leadsPorPagina
    )

  const indiceInicial =
    (paginaAtual - 1) *
    leadsPorPagina

  const leadsDaPagina =
    historicoFiltrado.slice(
      indiceInicial,
      indiceInicial +
        leadsPorPagina
    )

  function alterarBusca(
    event
  ) {
    setBuscaLead(
      event.target.value
    )

    setPaginaAtual(1)
  }

  function mudarPagina(
    pagina
  ) {
    setPaginaAtual(
      pagina
    )
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>LeadFlow</h1>

        <p>
          Distribuição inteligente
          de leads
        </p>
      </header>

      <ResumoLeads
        totalLeads={
          totalLeads
        }
        totalFacebook={
          totalFacebook
        }
        totalInstagram={
          totalInstagram
        }
        totalOutros={
          totalOutros
        }
      />

      <section className="card grafico-card">
        <div className="grafico-cabecalho">
          <div>
            <h2>
              Desempenho dos leads
            </h2>

            <p>
              Evolução dos leads
              por origem
            </p>
          </div>

          <div className="grafico-abas">
            {[
              'dia',
              'semana',
              'mes',
              'ano'
            ].map(
              (periodo) => (
                <button
                  key={
                    periodo
                  }
                  className={
                    periodoGrafico ===
                    periodo
                      ? 'aba-ativa'
                      : ''
                  }
                  onClick={() =>
                    setPeriodoGrafico(
                      periodo
                    )
                  }
                >
                  {periodo ===
                  'dia'
                    ? 'Dia'
                    : periodo ===
                        'semana'
                      ? 'Semana'
                      : periodo ===
                          'mes'
                        ? 'Mês'
                        : 'Ano'}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grafico-legenda">
          <span className="legenda-facebook">
            ● Facebook
          </span>

          <span className="legenda-instagram">
            ● Instagram
          </span>

          <span className="legenda-outro">
            ● Outros
          </span>
        </div>

        <div className="grafico-area">
          {dadosGrafico.length ===
          0 ? (
            <div className="grafico-vazio">
              Nenhum lead para
              exibir no gráfico.
            </div>
          ) : (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={
                  dadosGrafico
                }
              >
                <CartesianGrid
                  stroke="#333333"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="periodo"
                  stroke="#ffffff"
                  tick={{
                    fill:
                      '#ffffff',
                    fontSize: 12
                  }}
                />

                <YAxis
                  stroke="#ffffff"
                  allowDecimals={
                    false
                  }
                  tick={{
                    fill:
                      '#ffffff',
                    fontSize: 12
                  }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      '#ffffff',
                    color:
                      '#111111'
                  }}
                  labelStyle={{
                    color:
                      '#111111',
                    fontWeight:
                      'bold'
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="Facebook"
                  stroke="#1877f2"
                  strokeWidth={3}
                  dot={false}
                />

                <Line
                  type="monotone"
                  dataKey="Instagram"
                  stroke="#c13584"
                  strokeWidth={3}
                  dot={false}
                />

                <Line
                  type="monotone"
                  dataKey="Outro"
                  stroke="#dddddd"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="card">
          <h2>
            {vendedorEditando !==
            null
              ? 'Editar vendedor'
              : 'Cadastrar vendedor'}
          </h2>

          <form
            className="cadastro-form"
            onSubmit={
              cadastrarVendedor
            }
          >
            <input
              type="text"
              placeholder="Nome do vendedor"
              value={nome}
              onChange={(
                event
              ) => {
                setNome(
                  event.target
                    .value
                )

                setErroCadastro(
                  ''
                )
              }}
            />

            <input
              type="tel"
              inputMode="numeric"
              placeholder="WhatsApp com DDD"
              value={
                whatsapp
              }
              maxLength="11"
              onChange={
                alterarWhatsapp
              }
            />

            <button type="submit">
              {vendedorEditando !==
              null
                ? 'Salvar'
                : 'Cadastrar'}
            </button>

            {vendedorEditando !==
              null && (
              <button
                type="button"
                className="btn-cancelar"
                onClick={
                  cancelarEdicao
                }
              >
                Cancelar
              </button>
            )}
          </form>

          {erroCadastro && (
            <p className="mensagem-erro">
              {
                erroCadastro
              }
            </p>
          )}
        </div>

        <div className="card">
          <h2>Fila</h2>

          {vendedoresAtivos.length ===
          0 ? (
            <p>
              Nenhum vendedor
              ativo.
            </p>
          ) : (
            <>
              <span className="card-label">
                Próximo vendedor
              </span>

              <p className="proximo-vendedor">
                {proximoVendedor
                  ?.nome ||
                  'Carregando...'}
              </p>
            </>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Vendedores</h2>

        {vendedores.length ===
        0 ? (
          <p>
            Nenhum vendedor
            cadastrado.
          </p>
        ) : (
          <div className="lista-vendedores">
            {vendedores.map(
              (
                vendedor,
                index
              ) => (
                <div
                  className="vendedor-item"
                  key={
                    vendedor.id
                  }
                >
                  <div>
                    <strong>
                      {
                        vendedor.nome
                      }
                    </strong>

                    <span className="vendedor-whatsapp">
                      {formatarTelefone(
                        vendedor.whatsapp
                      )}
                    </span>

                    <span className="vendedor-leads">
                      Leads recebidos:{' '}
                      {contarLeadsVendedor(
                        vendedor.nome
                      )}
                    </span>
                  </div>

                  <div className="vendedor-acoes">
                    <span
                      className={
                        vendedor.ativo
                          ? 'status status-ativo'
                          : 'status status-inativo'
                      }
                    >
                      {vendedor.ativo
                        ? 'Ativo'
                        : 'Desativado'}
                    </span>

                    <button
                      className="btn-editar"
                      onClick={() =>
                        editarVendedor(
                          index
                        )
                      }
                    >
                      Editar
                    </button>

                    <button
                      onClick={() =>
                        alternarStatus(
                          index
                        )
                      }
                    >
                      {vendedor.ativo
                        ? 'Desativar'
                        : 'Ativar'}
                    </button>

                    <button
                      className="btn-excluir"
                      onClick={() =>
                        excluirVendedor(
                          index
                        )
                      }
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>

      <section className="card simulador">
        <h2>
          Simulador de entrada
          de lead
        </h2>

        <p className="simulador-descricao">
          Simula o clique que
          futuramente virá
          automaticamente do
          anúncio.
        </p>

        <div className="simulador-controles">
          <div>
            <label>
              Origem do teste
            </label>

            <select
              value={origem}
              onChange={(
                event
              ) =>
                setOrigem(
                  event.target
                    .value
                )
              }
            >
              <option value="Facebook">
                Facebook
              </option>

              <option value="Instagram">
                Instagram
              </option>

              <option value="Outro">
                Outro
              </option>
            </select>
          </div>

          <button
            onClick={
              distribuirLead
            }
          >
            Simular clique no
            anúncio
          </button>
        </div>

        <p className="ultimo-lead">
          {ultimoLead}
        </p>
      </section>

      <section className="card">
        <div className="historico-cabecalho">
          <div>
            <h2>
              Histórico de leads
            </h2>

            <p>
              Leads distribuídos do
              mais recente para o
              mais antigo.
            </p>
          </div>

          <div className="busca-leads">
            <input
              type="text"
              placeholder="Buscar nome, WhatsApp, vendedor..."
              value={
                buscaLead
              }
              onChange={
                alterarBusca
              }
            />
          </div>
        </div>

        <div className="historico-box">
          {leadsDaPagina.length ===
          0 ? (
            <p className="historico-vazio">
              {historico.length ===
              0
                ? 'Nenhum lead distribuído.'
                : 'Nenhum lead encontrado.'}
            </p>
          ) : (
            <div className="historico-lista">
              {leadsDaPagina.map(
                (lead) => (
                  <div
                    className="historico-item"
                    key={
                      lead.id
                    }
                  >
                    <strong className="lead-id">
                      #
                      {String(
                        lead.id
                      ).padStart(
                        4,
                        '0'
                      )}
                    </strong>

                    <strong>
                      {
                        lead.clienteNome
                      }
                    </strong>

                    <span>
                      <strong className="whatsapp-label">
                        WhatsApp:
                      </strong>{' '}
                      {formatarTelefone(
                        lead.clienteWhatsapp
                      )}
                    </span>

                    <span
                      className={classeOrigem(
                        lead.origem
                      )}
                    >
                      {
                        lead.origem
                      }
                    </span>

                    <span>
                      Vendedor:{' '}
                      <strong>
                        {
                          lead.vendedor
                        }
                      </strong>
                    </span>

                    <strong className="data-hora">
                      {
                        lead.dataHora
                      }
                    </strong>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {totalPaginas >
          1 && (
          <div className="paginacao">
            <button
              disabled={
                paginaAtual ===
                1
              }
              onClick={() =>
                mudarPagina(
                  paginaAtual -
                    1
                )
              }
            >
              ‹
            </button>

            {Array.from(
              {
                length:
                  totalPaginas
              },
              (_, index) =>
                index + 1
            ).map(
              (pagina) => (
                <button
                  key={
                    pagina
                  }
                  className={
                    paginaAtual ===
                    pagina
                      ? 'pagina-ativa'
                      : ''
                  }
                  onClick={() =>
                    mudarPagina(
                      pagina
                    )
                  }
                >
                  {
                    pagina
                  }
                </button>
              )
            )}

            <button
              disabled={
                paginaAtual ===
                totalPaginas
              }
              onClick={() =>
                mudarPagina(
                  paginaAtual +
                    1
                )
              }
            >
              ›
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard