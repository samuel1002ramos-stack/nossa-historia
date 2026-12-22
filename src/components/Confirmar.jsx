// Pergunta com dois botões grandes, para ninguém apagar por engano.
export default function Confirmar({ texto, sim = 'Sim, apagar', nao = 'Não, voltar', onSim, onNao }) {
  return (
    <div className="modal" onClick={onNao}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <p>{texto}</p>
        <div className="modal-botoes">
          <button className="secundario" onClick={onNao}>{nao}</button>
          <button className="perigo" onClick={onSim}>{sim}</button>
        </div>
      </div>
    </div>
  )
}
