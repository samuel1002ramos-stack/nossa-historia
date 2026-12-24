import { useState } from 'react'

// A linha do tempo é editável só pelo administrador (o banco de dados também confere isso).
export default function Jornada({ eventos, salvarEvento, excluirEvento, moverEvento, admin, aviso }) {
  const [edicao, setEdicao] = useState(null) // null = formulário fechado

  async function salvar(e) {
    e.preventDefault()
    const ok = await salvarEvento({
      id: edicao.id,
      quando: edicao.quando.trim(),
      titulo: edicao.titulo.trim(),
      texto: edicao.texto.trim(),
    })
    if (ok) setEdicao(null)
    aviso(ok ? 'Linha do tempo atualizada ✨' : 'Não consegui salvar. Tente de novo.')
  }

  async function excluir(ev) {
    if (!window.confirm(`Excluir "${ev.titulo}"?`)) return
    const ok = await excluirEvento(ev.id)
    if (!ok) aviso('Não consegui excluir. Tente de novo.')
  }

  async function mover(indice, direcao) {
    const ok = await moverEvento(indice, direcao)
    if (!ok) aviso('Não consegui mudar a ordem. Tente de novo.')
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
