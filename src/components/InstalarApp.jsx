import { useEffect, useState } from 'react'
import { estaInstalado } from '../lib/instalado.js'

// Cartão "Instale o app no seu celular".
// Não é um app de loja: é o próprio site instalado na tela inicial, com ícone
// e tela cheia (PWA). No Android abre o instalador; no iPhone mostra os passos.
export default function InstalarApp() {
  const [evento, setEvento] = useState(null)
  const [ajuda, setAjuda] = useState(false)

  useEffect(() => {
    const aoPoder = (e) => {
      e.preventDefault()
      setEvento(e)
    }
    window.addEventListener('beforeinstallprompt', aoPoder)
    return () => window.removeEventListener('beforeinstallprompt', aoPoder)
  }, [])

  const jaInstalado = estaInstalado()
  if (jaInstalado) return null

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)

  async function instalar() {
    if (evento) {
      evento.prompt()
      await evento.userChoice
      setEvento(null)
    } else {
      setAjuda(!ajuda)
    }
  }

  return (
    <div className="instalar">
      <div className="instalar-topo">
        <span className="ico">📲</span>
        <div>
          <b>Tenha o app no seu celular</b>
          <small>Um ícone na tela inicial, como qualquer aplicativo.</small>
        </div>
      </div>
      <button className="primary" onClick={instalar}>
        {evento ? 'Instalar o aplicativo' : 'Como instalar'}
      </button>
      {ajuda && (
        <ol className="instalar-passos">
          {ios ? (
            <>
              <li>Abra este site no <b>Safari</b>.</li>
              <li>Toque no botão <b>Compartilhar</b> (o quadradinho com a seta ⬆).</li>
              <li>Escolha <b>Adicionar à Tela de Início</b>.</li>
              <li>Toque em <b>Adicionar</b>.</li>
              <li>
                Abra o app pelo ícone novo. Na primeira vez ele pede o seu link: no <b>WhatsApp</b>,
                segure o dedo no link, toque em <b>Copiar</b> e volte no app.
              </li>
            </>
          ) : (
            <>
              <li>Abra este site no <b>Chrome</b>.</li>
              <li>Toque nos <b>3 pontinhos ⋮</b> no canto de cima.</li>
              <li>Escolha <b>Instalar aplicativo</b> (ou <b>Adicionar à tela inicial</b>).</li>
              <li>Confirme. Pronto!</li>
            </>
          )}
          <li className="instalar-dica">
            Se você abriu por um link do WhatsApp, toque nos 3 pontinhos e escolha
            <b> Abrir no navegador</b> primeiro.
          </li>
        </ol>
      )}
    </div>
  )
}
