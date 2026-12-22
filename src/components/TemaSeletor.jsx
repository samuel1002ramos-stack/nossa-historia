import { TEMA_NEUTRO } from '../themes.js'

// Aparece só na página Início. Mostra "Normal" + o tema da época + o que está chegando
// (com cadeado). Se não houver nenhuma edição especial por perto, nem aparece.
export default function TemaSeletor({ atual, temas, liberado, onEscolher }) {
  if (temas.length === 0) return null
  const todos = [TEMA_NEUTRO, ...temas]
  return (
    <div className="temas">
      <div className="temas-titulo">Edições especiais</div>
      <div className="temas-lista">
        {todos.map((t) => {
          const aberto = liberado(t)
          return (
            <button
              key={t.id}
              className={'tema-chip' + (atual === t.id ? ' ativo' : '') + (aberto ? '' : ' trancado')}
              onClick={() => onEscolher(t)}
              aria-label={aberto ? t.nome : `${t.nome} (trancado)`}
            >
              <span>{t.emoji}</span> {t.nome} {!aberto && <span className="cadeado">🔒</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
