export default function Header({ tema, letraGrande, alternarLetra }) {
  return (
    <>
      <div className="topline"></div>
      <header className="header">
        <div className="eyebrow">um cantinho feito de lembranças</div>
        <div className="brand">{tema.titulo}</div>
        <div className="subtitle">
          Cada foto guarda um momento.
          <br />
          Cada momento faz parte da nossa história.
        </div>
        <div className="lights">
          {Array.from({ length: 9 }).map((_, i) => (
            <i className="bulb" key={i}></i>
          ))}
        </div>
        <button className="letra-btn" onClick={alternarLetra}>
          🔍 {letraGrande ? 'Letra normal' : 'Letra maior'}
        </button>
      </header>
    </>
  )
}
