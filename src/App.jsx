import { useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import TabBar from './components/TabBar.jsx'
import TemaSeletor from './components/TemaSeletor.jsx'
import SemAcesso from './components/SemAcesso.jsx'
import Carregando from './components/Carregando.jsx'
import Inicio from './pages/Inicio.jsx'
import Album from './pages/Album.jsx'
import Enviar from './pages/Enviar.jsx'
import Jornada from './pages/Jornada.jsx'
import Convites from './pages/Convites.jsx'
import { useLocalStorage } from './lib/useLocalStorage.js'
import { useSessao } from './lib/sessao.js'
import { useDados } from './lib/useDados.js'
import { TEMAS, TEMA_NEUTRO, estaLiberado, temaDaEpoca, temaPorId, textoAbertura, visivel } from './themes.js'

// Porteiro: só deixa entrar quem tem login válido (o link pessoal).
export default function App() {
  const { estado, sair, colar } = useSessao()
  if (estado.fase === 'carregando') return <Carregando />
  if (estado.fase === 'erro') return <SemAcesso motivo={estado.motivo} onColar={colar} />
  return <Casa perfil={estado} sair={sair} />
}

function Casa({ perfil, sair }) {
  const [aba, setAba] = useState('inicio')
  const [modoEnviar, setModoEnviar] = useState(null) // 'foto' | 'mensagem' | null
  const nome = perfil.nome
  const dados = useDados(perfil.id)
  const { fotos, mensagens, eventos } = dados
  const [letraGrande, setLetraGrande] = useLocalStorage('ns_letra_grande', false)
  // 'auto' = usa o tema da época. Ou o id do tema que a pessoa escolheu.
  const [escolha, setEscolha] = useLocalStorage('ns_tema', 'auto')
  // Só quem é administrador de verdade (confirmado no banco) vê o botão. O modo liga e desliga.
  const souAdmin = perfil.papel === 'admin'
  const [modoAdmin, setModoAdmin] = useState(false)
  const admin = souAdmin && modoAdmin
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
    if (admin && aba === 'convites') setAba('inicio')
    setModoAdmin(!modoAdmin)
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
        {dados.falhou && (
          <div className="admin-faixa">
            Não consegui atualizar o álbum.{' '}
            <button className="link" onClick={dados.recarregar}>Tentar de novo</button>
          </div>
        )}
        <main>
          {aba === 'inicio' && (
            <Inicio
              fotos={fotos}
              mensagens={mensagens}
              tema={tema}
              nome={nome}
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
              mensagens={mensagens}
              meuId={perfil.id}
              apagarFoto={dados.apagarFoto}
              apagarMensagem={dados.apagarMensagem}
              admin={admin}
              aviso={aviso}
              irPara={irPara}
            />
          )}
          {aba === 'enviar' && (
            <Enviar
              modoInicial={modoEnviar}
              nome={nome}
              adicionarFotos={dados.adicionarFotos}
              adicionarMensagem={dados.adicionarMensagem}
              aviso={aviso}
              irPara={irPara}
            />
          )}
          {aba === 'historia' && (
            <Jornada
              eventos={eventos}
              salvarEvento={dados.salvarEvento}
              excluirEvento={dados.excluirEvento}
              moverEvento={dados.moverEvento}
              admin={admin}
              aviso={aviso}
            />
          )}
          {aba === 'convites' && admin && <Convites meuId={perfil.id} aviso={aviso} />}
        </main>

        <div className="footer">
          Feito com <span>♥</span> para a nossa família
          <br />
          {souAdmin && (
            <>
              <button className="admin-botao" onClick={alternarAdmin}>
                {admin ? '🔓 Sair do modo administrador' : '🔑 Administrador'}
              </button>
              <br />
              <button className="link" onClick={sair}>Sair deste aparelho</button>
            </>
          )}
        </div>

        <TabBar aba={aba} admin={admin} onChange={(id) => irPara(id)} />
      </div>

      <div className={'toast' + (toast ? ' show' : '')} role="status">{toast}</div>
    </>
  )
}
