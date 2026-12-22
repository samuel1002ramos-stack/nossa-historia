import { useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import TabBar from './components/TabBar.jsx'
import TemaSeletor from './components/TemaSeletor.jsx'
import BoasVindas from './components/BoasVindas.jsx'
import Inicio from './pages/Inicio.jsx'
import Album from './pages/Album.jsx'
import Enviar from './pages/Enviar.jsx'
import Jornada from './pages/Jornada.jsx'
import { useLocalStorage } from './lib/useLocalStorage.js'
import { EVENTOS_PADRAO } from './lib/eventosPadrao.js'
import { TEMAS, TEMA_NEUTRO, estaLiberado, temaDaEpoca, temaPorId, textoAbertura, visivel } from './themes.js'

export default function App() {
  const [aba, setAba] = useState('inicio')
  const [modoEnviar, setModoEnviar] = useState(null) // 'foto' | 'mensagem' | null
  // Mesmas chaves do HTML original, então o que já foi salvo continua aparecendo
  const [fotos, salvarFotos] = useLocalStorage('nn_photos', [])
  const [mensagens, salvarMensagens] = useLocalStorage('nn_messages', [])
  const [eventos, salvarEventos] = useLocalStorage('ns_eventos', EVENTOS_PADRAO)
  const [nome, setNome] = useLocalStorage('ns_nome', '')
  const [letraGrande, setLetraGrande] = useLocalStorage('ns_letra_grande', false)
  // 'auto' = usa o tema da época. Ou o id do tema que a pessoa escolheu.
  const [escolha, setEscolha] = useLocalStorage('ns_tema', 'auto')
  // PROVISÓRIO: na Etapa 3, "administrador" passará a depender do login (Supabase).
  const [admin, setAdmin] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef(null)

  const hoje = new Date()
  // No modo administrador todos os temas ficam abertos, para você poder visualizar.
  const liberado = (t) => admin || estaLiberado(t, hoje)

  // Só aparecem o tema da época e o que está chegando. No modo administrador, todos.
  const temasVisiveis = admin ? TEMAS : TEMAS.filter((t) => visivel(t, hoje))

  const daEpoca = temaDaEpoca(hoje) || TEMA_NEUTRO
  let tema = daEpoca
  if (escolha !== 'auto') {
    const t = temaPorId(escolha)
    tema = liberado(t) ? t : daEpoca
  }

  useEffect(() => {
    document.body.className = 'tema-' + tema.id
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', tema.cor)
  }, [tema.id, tema.cor])

  useEffect(() => {
    document.documentElement.style.setProperty('--letra', letraGrande ? '1.2' : '1')
  }, [letraGrande])

  function aviso(texto) {
    setToast(texto)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 4000)
  }

  function irPara(id, modo = null) {
    setModoEnviar(modo)
    setAba(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function escolherTema(t) {
    if (!liberado(t)) {
      aviso(`🔒 ${t.nome}: ${textoAbertura(t, hoje)}`)
      return
    }
    setEscolha(t.id)
  }

  function alternarAdmin() {
    setAdmin(!admin)
    aviso(admin ? 'Modo administrador desligado' : 'Modo administrador ligado 🔑')
  }

  return (
    <>
      <div className="phone">
        <Header
          tema={tema}
          letraGrande={letraGrande}
          alternarLetra={() => setLetraGrande(!letraGrande)}
        />
        {admin && (
          <div className="admin-faixa">
            🔑 Modo administrador ligado · temas liberados · você pode editar e apagar tudo
          </div>
        )}
        <main>
          {aba === 'inicio' && (
            <Inicio
              fotos={fotos}
              mensagens={mensagens}
              tema={tema}
              nome={nome}
              naoSouEu={() => setNome('')}
              irPara={irPara}
              seletor={
                <TemaSeletor
                  atual={tema.id}
                  temas={temasVisiveis}
                  liberado={liberado}
                  onEscolher={escolherTema}
                />
              }
            />
          )}
          {aba === 'album' && (
            <Album
              fotos={fotos}
              salvarFotos={salvarFotos}
              mensagens={mensagens}
              salvarMensagens={salvarMensagens}
              nome={nome}
              admin={admin}
              aviso={aviso}
              irPara={irPara}
            />
          )}
          {aba === 'enviar' && (
            <Enviar
              modoInicial={modoEnviar}
              nome={nome}
              fotos={fotos}
              salvarFotos={salvarFotos}
              mensagens={mensagens}
              salvarMensagens={salvarMensagens}
              aviso={aviso}
              irPara={irPara}
            />
          )}
          {aba === 'historia' && (
            <Jornada
              eventos={eventos}
              salvarEventos={salvarEventos}
              admin={admin}
              aviso={aviso}
            />
          )}
        </main>

        <div className="footer">
          Feito com <span>♥</span> para a nossa família
          <br />
          <button className="admin-botao" onClick={alternarAdmin}>
            {admin ? '🔓 Sair do modo administrador' : '🔑 Administrador'}
          </button>
        </div>

        <TabBar aba={aba} onChange={(id) => irPara(id)} />
      </div>

      {!nome && <BoasVindas onEntrar={setNome} />}
      <div className={'toast' + (toast ? ' show' : '')} role="status">{toast}</div>
    </>
  )
}
