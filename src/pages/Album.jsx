import { useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import Confirmar from '../components/Confirmar.jsx'
import { anoDaFoto, formatarData, rotuloQuando } from '../lib/datas.js'

// ÁLBUM: só para ver. Fotos viram polaroids, mensagens viram bilhetinhos.
export default function Album({
  fotos, mensagens, meuId, apagarFoto, apagarMensagem, admin, aviso, irPara,
}) {
  const [filtro, setFiltro] = useState('tudo') // tudo | foto | msg
  const [ano, setAno] = useState('todos')
  const [aberta, setAberta] = useState(null) // posição na lista de fotos mostradas
  const [pergunta, setPergunta] = useState(null) // { texto, acao }

  // Cada pessoa só apaga o que ela mesma enviou (o administrador apaga tudo).
  // Quem garante isso de verdade é o banco de dados; aqui só escondemos o botão.
  const pode = (autorId) => admin || autorId === meuId
  // número fixo a partir do id, para a cor do bilhete não mudar de lugar
  const numero = (id) => [...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0)

  // Junta fotos e mensagens, mais novas (enviadas) primeiro
  const todos = [
    ...fotos.map((p) => ({
      tipo: 'foto', p, i: p.id, quando: p.data ? +new Date(p.data) : 0, ano: anoDaFoto(p),
    })),
    ...mensagens.map((m) => ({
      tipo: 'msg', m, i: m.id, quando: m.data ? +new Date(m.data) : 0,
      ano: m.data ? new Date(m.data).getFullYear() : null,
    })),
  ].sort((a, b) => b.quando - a.quando)

  const anos = [...new Set(todos.map((t) => t.ano).filter(Boolean))].sort((a, b) => b - a)

  const mostrados = todos.filter(
    (t) => (filtro === 'tudo' || t.tipo === filtro) && (ano === 'todos' || t.ano === Number(ano))
  )
  const fotosMostradas = mostrados.filter((t) => t.tipo === 'foto').map((t) => ({ p: t.p, i: t.i }))

  function pedirApagarFoto(item) {
    setPergunta({
      texto: 'Quer mesmo apagar esta foto?',
      acao: async () => {
        const ok = await apagarFoto(item.p)
        setAberta(null)
        aviso(ok ? 'Foto apagada.' : 'Não consegui apagar. Tente de novo.')
      },
    })
  }

  function pedirApagarMensagem(id) {
    setPergunta({
      texto: 'Quer mesmo apagar esta mensagem?',
      acao: async () => {
        const ok = await apagarMensagem(id)
        aviso(ok ? 'Mensagem apagada.' : 'Não consegui apagar. Tente de novo.')
      },
    })
  }

  const rot = (n) => ((n * 37) % 5) * 0.7 - 1.4 // inclinação bem leve: de -1,4° a +1,4°

  return (
    <section className="panel active">
      <div className="section-head">
        <h3>Nosso álbum</h3>
        <span>{fotos.length} fotos · {mensagens.length} mensagens</span>
      </div>

      <div className="filtros">
        {[
          ['tudo', 'Tudo'],
          ['foto', '📸 Fotos'],
          ['msg', '💌 Mensagens'],
        ].map(([id, rotulo]) => (
          <button key={id} className={'filtro' + (filtro === id ? ' ativo' : '')} onClick={() => setFiltro(id)}>
            {rotulo}
          </button>
        ))}
      </div>

      {anos.length > 0 && (
        <label className="campo campo-ano">
          Mostrar o ano:
          <select value={ano} onChange={(e) => setAno(e.target.value)}>
            <option value="todos">Todos os anos</option>
            {anos.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      )}

      {mostrados.length === 0 ? (
        <div className="empty">
          🖼️<br />
          {todos.length === 0
            ? 'O álbum está esperando as primeiras lembranças.'
            : 'Nada por aqui com esse filtro.'}
          {todos.length === 0 && (
            <button className="primary" style={{ marginTop: 14, width: '100%' }} onClick={() => irPara('enviar')}>
              ➕ Enviar a primeira
            </button>
          )}
        </div>
      ) : (
        <div className="mural">
          {mostrados.map((t, n) => {
            if (t.tipo === 'foto') {
              const { p } = t
              const pos = fotosMostradas.findIndex((x) => x.i === t.i)
              return (
                <button
                  key={'f' + t.i}
                  className="polaroid"
                  style={{ '--rot': rot(n) + 'deg' }}
                  onClick={() => setAberta(pos)}
                  aria-label={`Abrir foto enviada por ${p.autor || 'um familiar'}`}
                >
                  {p.src ? <img src={p.src} alt="" loading="lazy" /> : <span className="sem-foto">📷</span>}
                  <span className="pol-texto">
                    <span className="pol-quando">
                      {rotuloQuando(p.quando) || formatarData(p.data) || 'Uma lembrança'}
                    </span>
                    {p.quem && <span className="pol-quem">com {p.quem}</span>}
                    <span className="pol-autor">enviada por {p.autor || 'a família'}</span>
                  </span>
                </button>
              )
            }
            const { m } = t
            return (
              <article
                key={'m' + t.i}
                className={'bilhete cor' + (numero(t.i) % 3)}
                style={{ '--rot': rot(n + 2) + 'deg' }}
              >
                <p>{m.text}</p>
                <div className="bil-rodape">
                  <b>{m.name}</b>
                  <small>{formatarData(m.data)}</small>
                </div>
                {pode(m.autor_id) && (
                  <button className="bil-apagar" onClick={() => pedirApagarMensagem(t.i)}>
                    🗑 Apagar
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}

      {aberta !== null && (
        <Lightbox
          itens={fotosMostradas}
          indice={aberta}
          onMudar={setAberta}
          onFechar={() => setAberta(null)}
          podeApagar={(p) => pode(p.autor_id)}
          onExcluir={pedirApagarFoto}
        />
      )}

      {pergunta && (
        <Confirmar
          texto={pergunta.texto}
          onNao={() => setPergunta(null)}
          onSim={() => {
            pergunta.acao()
            setPergunta(null)
          }}
        />
      )}

    </section>
  )
}
