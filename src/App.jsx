import { useState } from 'react'
import './App.css'
import Dashboard from './Dashboard'

function App() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [logado, setLogado] = useState(false)

  function entrar(event) {
    event.preventDefault()
    setLogado(true)
  }

  if (logado) {
    return <Dashboard />
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>LeadFlow</h1>
        <p>Distribuição inteligente de leads</p>

        <form onSubmit={entrar}>
          <label>E-mail</label>

          <input
            type="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label>Senha</label>

          <input
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
          />

          <button type="submit">
            Entrar
          </button>
        </form>
      </div>
    </div>
  )
}

export default App