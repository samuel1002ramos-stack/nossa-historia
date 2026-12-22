import { useState } from 'react'

// A linha do tempo agora é editável pelo administrador.
// Por enquanto fica salva neste navegador. Na Etapa 3 vai para o banco de dados.
export default function Jornada({ eventos, salvarEventos, admin, aviso }) {
  const [edicao, setEdicao] = useState(null) // null = formulário fechado

  function salvar(e) {
    e.preventDefault()
    const ev = {
      ...edicao,
      quando: edicao.quando.trim(),
      titulo: edicao.titulo.trim(),
      texto: edicao.texto.trim(),
    }
    if (ev.id) salvarEventos(eventos.map((x) => (x.id === ev.id ? ev : x)))
    else salvarEventos([...eventos, { ...ev, id: Date.now() }])
    setEdicao(null)
    aviso('Linha do tempo atualizada ✨')
  }

  function excluir(ev) {
    if (!window.confirm(`Excluir "${ev.titulo}"?`)) return
    salvarEventos(eventos.filter((x) => x.id !== ev.id))
  }

  function mover(indice, direcao) {
    const novo = [...eventos]
    const alvo = indice + direcao
    if (alvo < 0 || alvo >= novo.length) return
    ;[novo[indice], novo[alvo]] = [novo[alvo], novo[indice]]
    salvarEventos(novo)
  }

  return (
    <section className="panel active">
      <div className="section-head">
        <h3>Pequenos grandes momentos</h3>
        <span>nossa linha do tempo</span>
      </div>

      {admin && !edicao && (
        <button
          className="upload"
          onClick={() => setEdicao({ quando: '', titulo: '', texto: '' })}
        >
          ＋ Novo acontecimento
        </button>
      )}

      {admin && edicao && (
        <form className="form form-evento" onSubmit={salvar}>
          <input
            maxLength={30}
            placeholder='Quando? (ex: 1985, "Natal de 2018")'
            required
            value={edicao.quando}
            onChange={(e) => setEdicao({ ...edicao, quando: e.target.value })}
          />
          <input
            maxLength={60}
            placeholder="Título"
            required
            value={edicao.titulo}
            onChange={(e) => setEdicao({ ...edicao, titulo: e.target.value })}
          />
          <textarea
            maxLength={500}
            placeholder="Conte o que aconteceu..."
            required
            value={edicao.texto}
            onChange={(e) => setEdicao({ ...edicao, texto: e.target.value })}
          />
          <div className="form-botoes">
            <button className="primary">Salvar</button>
            <button type="button" className="secundario" onClick={() => setEdicao(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="timeline">
        {eventos.map((e, i) => (
          <div className="event" key={e.id}>
            <small>{e.quando}</small>
            <b>{e.titulo}</b>
            <p>{e.texto}</p>
            {admin && (
              <div className="evento-admin">
                <button className="mini-btn" onClick={() => mover(i, -1)} aria-label="Subir">↑</button>
                <button className="mini-btn" onClick={() => mover(i, 1)} aria-label="Descer">↓</button>
                <button className="mini-btn" onClick={() => setEdicao({ ...e })}>✎ Editar</button>
                <button className="mini-btn" onClick={() => excluir(e)}>🗑</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="hero" style={{ marginTop: 24 }}>
        <div className="tree">⭐</div>
        <h2>A história continua...</h2>
        <p>O próximo momento especial pode começar agora. Registre ele aqui.</p>
      </div>
    </section>
  )
}
