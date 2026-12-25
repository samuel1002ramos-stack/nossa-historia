import { useState } from 'react'
import { estaInstalado } from '../lib/instalado.js'

// Tela mostrada quando não há login válido: sem link, link antigo, acesso bloqueado ou sem internet.
// Quando a pessoa pode entrar com o link dela, aparece o botão "Colar meu link".
// É assim que o app instalado no iPhone consegue entrar: lá o link nunca é aberto
// dentro do app, porque o app tem uma memória separada do navegador.
const TEXTOS = {
  rede: {
    ico: '📡',
    titulo: 'Sem conexão',
    texto: 'Não consegui conectar. Veja se o celular está com internet e tente de novo.',
    tentar: true,
  },
  link_invalido: {
    ico: '🔗',
    titulo: 'Este link não está valendo',
    texto: 'Peça para o Samuel enviar o seu link pessoal de novo pelo WhatsApp.',
    colar: 'Colar o link novo',
  },
  bloqueado: {
    ico: '🔒',
    titulo: 'Acesso desligado',
    texto: 'O seu acesso a este álbum está desligado. Fale com o Samuel.',
  },
  saiu: {
    ico: '👋',
    titulo: 'Você saiu deste aparelho',
    texto: 'Para entrar de novo, toque no seu link pessoal que o Samuel enviou pelo WhatsApp.',
    textoNoApp:
      'Para entrar de novo, copie o seu link pessoal no WhatsApp e cole aqui.',
    colar: 'Colar meu link',
  },
  falha: {
    ico: '😕',
    titulo: 'Algo deu errado',
    texto: 'Tente de novo daqui a pouco. Se continuar, avise o Samuel.',
    tentar: true,
  },
  sem_login: {
    ico: '💌',
    titulo: 'Bem-vindo ao Nossa História',
    texto:
      'Este é o álbum privado da nossa família. Para entrar, toque no seu link pessoal que o Samuel enviou pelo WhatsApp.',
    textoNoApp:
      'Este é o álbum privado da nossa família. Para entrar, copie o seu link pessoal no WhatsApp e cole aqui.',
    colar: 'Colar meu link',
  },
}

const AVISOS = {
  sem_link:
    'Não encontrei um link no que você copiou. No WhatsApp, segure o dedo no link, toque em Copiar e tente de novo.',
  permissao: 'Não consegui ler o que você copiou. Toque no botão de novo e permita.',
}

export default function SemAcesso({ motivo, onColar }) {
  const [aviso, setAviso] = useState('')
  const [entrando, setEntrando] = useState(false)
  const t = TEXTOS[motivo] || TEXTOS.sem_login
  // Dentro do app instalado, "toque no link" mandaria a pessoa para fora do app.
  const noApp = estaInstalado() && Boolean(t.textoNoApp)

  async function colar() {
    if (entrando) return
    setEntrando(true)
    setAviso('')
    const r = await onColar()
    setEntrando(false)
    if (r.erro === 'sem_link' || r.erro === 'permissao') setAviso(AVISOS[r.erro])
  }

  return (
    <div className="boasvindas">
      <div className="boas-card">
        <div className="boas-ico">{t.ico}</div>
        <h2>{t.titulo}</h2>
        <p>{noApp ? t.textoNoApp : t.texto}</p>
        {t.colar && onColar && (
          <>
            <button className="primary" onClick={colar} disabled={entrando} aria-describedby="boas-dica">
              {entrando ? 'Entrando…' : `📋 ${t.colar}`}
            </button>
            <small id="boas-dica" className="boas-dica">
              No WhatsApp, segure o dedo no seu link e toque em Copiar. Depois volte e toque no botão.
            </small>
          </>
        )}
        {aviso && (
          <p className="boas-aviso" role="alert">
            {aviso}
          </p>
        )}
        {t.tentar && (
          <button className="primary" onClick={() => window.location.reload()}>
            Tentar de novo
          </button>
        )}
        <small>Nossa História · uma história, muitas gerações.</small>
      </div>
    </div>
  )
}
