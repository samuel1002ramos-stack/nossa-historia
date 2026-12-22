import InstalarApp from '../components/InstalarApp.jsx'

export default function Inicio({ fotos, mensagens, tema, nome, naoSouEu, irPara, seletor }) {
  return (
    <section className="panel active">
      <div className="hero">
        <div className="tree">{tema.emoji}</div>
        <h2>{tema.frase}</h2>
        <p>{tema.texto}</p>
        <div className="date">{tema.rotulo(new Date())}</div>
      </div>

      <div className="ola">
        Olá, <b>{nome}</b>!
        <button className="link" onClick={naoSouEu}>Não sou eu</button>
      </div>

      <div className="grandes">
        <button className="opcao-grande" onClick={() => irPara('enviar', 'foto')}>
          <span className="ico">📸</span>
          <span>
            <b>Enviar uma foto</b>
            <small>Compartilhe um momento especial.</small>
          </span>
        </button>
        <button className="opcao-grande" onClick={() => irPara('enviar', 'mensagem')}>
          <span className="ico">💌</span>
          <span>
            <b>Escrever uma mensagem</b>
            <small>Deixe um recado para a família.</small>
          </span>
        </button>
        <button className="opcao-grande" onClick={() => irPara('album')}>
          <span className="ico">🖼️</span>
          <span>
            <b>Ver o álbum</b>
            <small>Todas as fotos e mensagens.</small>
          </span>
        </button>
      </div>

      <div className="stats">
        <div className="stat"><b>{fotos.length}</b><small>FOTOS</small></div>
        <div className="stat"><b>{mensagens.length}</b><small>MENSAGENS</small></div>
        <div className="stat"><b>∞</b><small>MEMÓRIAS</small></div>
      </div>

      <InstalarApp />

      <div className="section-head"><h3>Um desejo para hoje</h3></div>
      <div className="hero alt" style={{ padding: 18 }}>
        <p style={{ fontStyle: 'italic', fontFamily: "'Playfair Display', serif", color: '#f4e5c3' }}>
          “Que nunca faltem motivos para voltar, abraços para acolher e histórias para contar.”
        </p>
        <div className="date">Com carinho, para nossa família</div>
      </div>

      {seletor}
    </section>
  )
}
