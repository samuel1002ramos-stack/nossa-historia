// Menu fixo embaixo da tela, como nos aplicativos que a família já conhece.
const ABAS = [
  { id: 'inicio', icone: '🏠', rotulo: 'Início' },
  { id: 'album', icone: '🖼️', rotulo: 'Álbum' },
  { id: 'enviar', icone: '➕', rotulo: 'Enviar', destaque: true },
  { id: 'historia', icone: '📖', rotulo: 'História' },
]

const ABA_CONVITES = { id: 'convites', icone: '🔗', rotulo: 'Convites' }

export default function TabBar({ aba, admin, onChange }) {
  const abas = admin ? [...ABAS, ABA_CONVITES] : ABAS
  return (
    <nav className="tabbar" aria-label="Menu principal" style={{ "--abas": abas.length }}>
      {abas.map((a) => (
        <button
          key={a.id}
          className={'tab' + (aba === a.id ? ' ativa' : '') + (a.destaque ? ' destaque' : '')}
          onClick={() => onChange(a.id)}
          aria-current={aba === a.id ? 'page' : undefined}
        >
          <span className="tab-ico">{a.icone}</span>
          <span className="tab-txt">{a.rotulo}</span>
        </button>
      ))}
    </nav>
  )
}
