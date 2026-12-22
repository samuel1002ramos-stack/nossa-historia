import { formatarData, rotuloQuando } from '../lib/datas.js'

// Foto em tela cheia, com setas grandes para passar para a próxima ou anterior.
export default function Lightbox({ itens, indice, onMudar, onFechar, podeApagar, onExcluir }) {
  const item = itens[indice]
  if (!item) return null
  const p = item.p

  return (
    <div className="lightbox" onClick={onFechar}>
      <button className="lb-fechar" onClick={onFechar} aria-label="Fechar">✕</button>

      <div className="lb-corpo" onClick={(e) => e.stopPropagation()}>
        <img src={p.src} alt={`Foto enviada por ${p.autor || 'um familiar'}`} />
        <div className="lb-info">
          {rotuloQuando(p.quando) && <b>{rotuloQuando(p.quando)}</b>}
          {p.quem && <span>Com {p.quem}</span>}
          <small>
            Enviada por {p.autor || 'um familiar'}
            {p.data ? ` · ${formatarData(p.data)}` : ''}
          </small>
        </div>
        {podeApagar(p) && (
          <button className="lb-excluir" onClick={() => onExcluir(item)}>
            🗑 Apagar esta foto
          </button>
        )}
      </div>

      {indice > 0 && (
        <button
          className="lb-nav lb-ant"
          aria-label="Foto anterior"
          onClick={(e) => { e.stopPropagation(); onMudar(indice - 1) }}
        >‹</button>
      )}
      {indice < itens.length - 1 && (
        <button
          className="lb-nav lb-prox"
          aria-label="Próxima foto"
          onClick={(e) => { e.stopPropagation(); onMudar(indice + 1) }}
        >›</button>
      )}
    </div>
  )
}
