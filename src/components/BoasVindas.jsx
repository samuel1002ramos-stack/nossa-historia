import { useState } from 'react'

// Aparece só na primeira vez: pergunta o nome uma única vez.
export default function BoasVindas({ onEntrar }) {
  const [nome, setNome] = useState('')

  function enviar(e) {
    e.preventDefault()
    if (nome.trim()) onEntrar(nome.trim())
  }

  return (
    <div className="boasvindas">
      <form className="boas-card" onSubmit={enviar}>
        <div className="boas-ico">👋</div>
        <h2>Olá! Que bom ter você aqui.</h2>
        <p>Este é o álbum da nossa família. Para começar, qual é o seu nome?</p>
        <input
          autoFocus
          maxLength={35}
          placeholder="Escreva seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          aria-label="Seu nome"
        />
        <button className="primary" disabled={!nome.trim()}>
          Entrar
        </button>
        <small>Você só precisa fazer isso uma vez.</small>
      </form>
    </div>
  )
}
