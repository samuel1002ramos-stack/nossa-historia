// Tela mostrada quando não há login válido: sem link, link antigo, acesso bloqueado ou sem internet.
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
  },
}

export default function SemAcesso({ motivo }) {
  const t = TEXTOS[motivo] || TEXTOS.sem_login
  return (
    <div className="boasvindas">
      <div className="boas-card">
        <div className="boas-ico">{t.ico}</div>
        <h2>{t.titulo}</h2>
        <p>{t.texto}</p>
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
