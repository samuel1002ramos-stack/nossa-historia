import { useState } from 'react'
import { reduzirImagem } from '../lib/imagem.js'
import { MESES } from '../lib/datas.js'

const anoAtual = new Date().getFullYear()
const ANOS = Array.from({ length: anoAtual - 1929 }, (_, i) => anoAtual - i)

// Tela de ENVIAR: uma pergunta por vez, botões grandes.
export default function Enviar({
  modoInicial, nome, adicionarFotos, adicionarMensagem, aviso, irPara,
}) {
  const [modo, setModo] = useState(modoInicial) // null | foto | mensagem | pronto
  const [feito, setFeito] = useState('') // o que acabou de ser enviado
  const [passo, setPasso] = useState(1)
  const [previas, setPrevias] = useState([])
  const [quem, setQuem] = useState('')
  const [mes, setMes] = useState('')
  const [ano, setAno] = useState(anoAtual)
  const [texto, setTexto] = useState('')
  const [ocupado, setOcupado] = useState(false)

  function recomecar(novoModo) {
    setModo(novoModo)
    setFeito('')
    setPasso(1)
    setPrevias([])
    setQuem('')
    setMes('')
    setAno(anoAtual)
    setTexto('')
  }

  async function escolherArquivos(e) {
    const arquivos = [...e.target.files].filter((f) => f.type.startsWith('image/')).slice(0, 10)
    e.target.value = ''
    if (!arquivos.length) return
    setOcupado(true)
    const novas = []
    for (const f of arquivos) {
      try {
        novas.push(await reduzirImagem(f))
      } catch {
        aviso('Não consegui abrir uma das fotos.')
      }
    }
    setOcupado(false)
    if (!novas.length) return
    setPrevias(novas)
    // Sugere a data pela data do arquivo. A pessoa confere no passo 3.
    const d = new Date(arquivos[0].lastModified)
    if (!isNaN(d)) {
      setMes(String(d.getMonth() + 1))
      setAno(d.getFullYear())
    }
  }

  async function enviarFotos() {
    if (ocupado) return
    setOcupado(true)
    const ok = await adicionarFotos(
      previas.map((src) => ({ src, quem: quem.trim(), mes, ano }))
    )
    setOcupado(false)
    if (ok) {
      setFeito('foto')
      setModo('pronto')
    } else {
      aviso('Não consegui enviar. Veja a internet e tente de novo.')
    }
  }

  async function enviarMensagem(e) {
    e.preventDefault()
    if (ocupado) return
    setOcupado(true)
    const ok = await adicionarMensagem(texto.trim())
    setOcupado(false)
    if (ok) {
      setFeito('mensagem')
      setModo('pronto')
    } else {
      aviso('Não consegui enviar a mensagem. Tente de novo.')
    }
  }

  // ---------- ESCOLHER O QUE ENVIAR ----------
  if (!modo) {
    return (
      <section className="panel active">
        <div className="section-head"><h3>O que você quer enviar?</h3></div>
        <div className="grandes">
          <button className="opcao-grande" onClick={() => recomecar('foto')}>
            <span className="ico">📸</span>
            <span><b>Uma foto</b><small>Do celular ou do computador.</small></span>
          </button>
          <button className="opcao-grande" onClick={() => recomecar('mensagem')}>
            <span className="ico">💌</span>
            <span><b>Uma mensagem</b><small>Um recado, uma lembrança.</small></span>
          </button>
        </div>
      </section>
    )
  }

  // ---------- TELA DE SUCESSO ----------
  if (modo === 'pronto') {
    return (
      <section className="panel active">
        <div className="sucesso">
          <div className="sucesso-ico">✓</div>
          <h2>{feito === 'foto' ? 'Foto enviada!' : 'Mensagem enviada!'}</h2>
          <p>Obrigado, {nome}. Já está no álbum da família.</p>
          <button className="primary" onClick={() => irPara('album')}>Ver no álbum</button>
          <button className="secundario" onClick={() => recomecar(feito === 'foto' ? 'foto' : 'mensagem')}>
            {feito === 'foto' ? 'Enviar outra foto' : 'Escrever outra mensagem'}
          </button>
        </div>
      </section>
    )
  }

  // ---------- MENSAGEM ----------
  if (modo === 'mensagem') {
    return (
      <section className="panel active">
        <div className="section-head"><h3>Escrever uma mensagem</h3></div>
        <form className="form" onSubmit={enviarMensagem}>
          <label className="pergunta" htmlFor="msg">O que você quer dizer para a família?</label>
          <textarea
            id="msg"
            className="msg-grande"
            maxLength={400}
            placeholder="Escreva aqui..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <small className="dica">
            🎤 Dica: toque no microfone do teclado do celular para falar em vez de digitar.
          </small>
          <div className="form-botoes">
            <button type="button" className="secundario" onClick={() => setModo(null)}>‹ Voltar</button>
            <button className="primary" disabled={!texto.trim() || ocupado}>
              {ocupado ? 'Enviando…' : 'Enviar mensagem'}
            </button>
          </div>
        </form>
      </section>
    )
  }

  // ---------- FOTO (3 passos) ----------
  const podeAvancar = passo === 1 ? previas.length > 0 : true
  return (
    <section className="panel active">
      <div className="passo-topo">
        <span>Passo {passo} de 3</span>
        <div className="progresso" aria-hidden="true">
          {[1, 2, 3].map((n) => <i key={n} className={n <= passo ? 'on' : ''}></i>)}
        </div>
      </div>

      {previas.length > 0 && (
        <div className="previa">
          {previas.map((src, i) => <img key={i} src={src} alt="" />)}
        </div>
      )}

      {passo === 1 && (
        <>
          <h2 className="pergunta">Escolha a foto</h2>
          <label className="upload grande">
            {ocupado ? 'Preparando… aguarde' : previas.length ? '📷 Escolher outra' : '📷 Escolher foto'}
            <input type="file" accept="image/*" multiple onChange={escolherArquivos} disabled={ocupado} />
          </label>
          <small className="dica">Você pode escolher até 10 fotos de uma vez.</small>
        </>
      )}

      {passo === 2 && (
        <>
          <h2 className="pergunta">Quem está na foto?</h2>
          <div className="form">
            <input
              maxLength={80}
              placeholder="Ex: Vó Maria e tio João"
              value={quem}
              onChange={(e) => setQuem(e.target.value)}
              aria-label="Quem está na foto"
            />
          </div>
          <small className="dica">Se preferir, pode deixar em branco e continuar.</small>
        </>
      )}

      {passo === 3 && (
        <>
          <h2 className="pergunta">Quando foi?</h2>
          <div className="form">
            <label className="campo">
              Mês
              <select value={mes} onChange={(e) => setMes(e.target.value)}>
                <option value="">Não lembro o mês</option>
                {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </label>
            <label className="campo">
              Ano
              <select value={ano} onChange={(e) => setAno(e.target.value)}>
                {ANOS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
          </div>
          <small className="dica">Já preenchemos com a data da foto. Confira se está certo.</small>
        </>
      )}

      <div className="form-botoes" style={{ marginTop: 18 }}>
        <button
          className="secundario"
          onClick={() => (passo === 1 ? setModo(null) : setPasso(passo - 1))}
        >
          ‹ Voltar
        </button>
        {passo < 3 ? (
          <button className="primary" disabled={!podeAvancar} onClick={() => setPasso(passo + 1)}>
            Continuar ›
          </button>
        ) : (
          <button className="primary" disabled={ocupado} onClick={enviarFotos}>
            {ocupado ? 'Enviando… aguarde' : 'Enviar ✓'}
          </button>
        )}
      </div>
    </section>
  )
}
