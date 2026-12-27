import { useEffect, useState } from 'react'
import Confirmar from '../components/Confirmar.jsx'
import { chamarConvites, listarPessoas, mensagemWhatsApp } from '../lib/convitesApi.js'
import { formatarData } from '../lib/datas.js'

// ABA DO ADMINISTRADOR: cria as pessoas e gera o link pessoal de cada uma.
export default function Convites({ meuId, aviso }) {
  const [pessoas, setPessoas] = useState(null)
  const [nome, setNome] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [novo, setNovo] = useState(null) // { nome, link } — o link só aparece agora
  const [pergunta, setPergunta] = useState(null)

  async function atualizar() {
    const lista = await listarPessoas()
    if (lista) setPessoas(lista)
    else aviso('Não consegui carregar a lista.')
  }
  useEffect(() => { atualizar() }, [])

  const erroTexto = (r) =>
    r.erro === 'rede' ? 'Sem conexão. Tente de novo.'
    : r.erro === 'so_admin' ? 'Só o administrador pode fazer isso.'
    : r.erro === 'criar_usuario'
      ? 'Não consegui criar o acesso. Me mande esta mensagem: ' + (r.detalhe || 'sem detalhe')
    : 'Algo deu errado. Tente de novo.'

  async function criar(e) {
    e.preventDefault()
    if (!nome.trim() || ocupado) return
    setOcupado(true)
    const r = await chamarConvites({ acao: 'criar', nome: nome.trim() })
    setOcupado(false)
    if (!r.ok) return aviso(erroTexto(r))
    setNovo({ nome: r.nome, link: r.link })
    setNome('')
    atualizar()
  }

  async function gerarNovoLink(p) {
    const r = await chamarConvites({ acao: 'novo_link', user_id: p.id })
    if (!r.ok) return aviso(erroTexto(r))
    setNovo({ nome: r.nome, link: r.link })
    atualizar()
  }

  async function mudarAcesso(p, bloquear) {
    const r = await chamarConvites({ acao: bloquear ? 'bloquear' : 'desbloquear', user_id: p.id })
    if (!r.ok) return aviso(erroTexto(r))
    aviso(bloquear ? `${p.nome} foi bloqueado(a).` : `${p.nome} foi liberado(a).`)
    atualizar()
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(novo.link)
      aviso('Link copiado ✓')
    } catch {
      aviso('Não deu para copiar. Segure o dedo no link e escolha copiar.')
    }
  }

  const situacao = (p) =>
    !p.ativo ? '🚫 Bloqueado(a)'
    : p.id === meuId ? '⭐ Você'
    : p.entrou ? `✅ Entrou em ${formatarData(p.entrou)}`
    : '⏳ Ainda não entrou'

  return (
    <section className="panel active">
      <div className="section-head">
        <h3>Convites</h3>
        <span>quem pode entrar</span>
      </div>

      <form className="form" onSubmit={criar}>
        <label className="pergunta" htmlFor="nome-novo">Nome da pessoa</label>
        <input
          id="nome-novo"
          maxLength={60}
          placeholder="Ex: Júlia"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <button className="primary" disabled={!nome.trim() || ocupado}>
          {ocupado ? 'Criando…' : '➕ Criar link pessoal'}
        </button>
      </form>

      {novo && (
        <div className="convite-novo">
          <b>Link de {novo.nome} pronto!</b>
          <p>
            Ele aparece <u>só agora</u>. Envie já. Se perder, é só gerar um novo (o antigo deixa de funcionar).
          </p>
          <p>
            No iPhone, a pessoa que já tem o app instalado precisa copiar este link e colar
            dentro do app (botão "Colar meu link").
          </p>
          <code className="convite-link">{novo.link}</code>
          <a
            className="primary convite-zap"
            href={mensagemWhatsApp(novo.nome, novo.link)}
            target="_blank"
            rel="noopener noreferrer"
          >
            💬 Enviar pelo WhatsApp
          </a>
          <button className="secundario" onClick={copiar}>📋 Copiar link</button>
          <button className="link" onClick={() => setNovo(null)}>Fechar</button>
        </div>
      )}

      <div className="section-head" style={{ marginTop: 22 }}>
        <h3>Pessoas</h3>
        <span>{pessoas ? pessoas.length : '…'}</span>
      </div>

      {!pessoas && <p className="aviso-demo">Carregando…</p>}
      <div className="pessoas">
        {pessoas && pessoas.map((p) => (
          <div className="pessoa" key={p.id}>
            <div className="pessoa-nome">
              <b>{p.nome}</b>
              {p.papel === 'admin' && <small> · administrador</small>}
              <small className="pessoa-sit">{situacao(p)}</small>
            </div>
            {p.id !== meuId && (
              <div className="evento-admin">
                <button
                  className="mini-btn"
                  onClick={() => setPergunta({
                    texto: `Gerar um link novo para ${p.nome}? O link antigo vai parar de funcionar.`,
                    sim: 'Sim, gerar novo',
                    acao: () => gerarNovoLink(p),
                  })}
                >
                  🔗 Novo link
                </button>
                {p.ativo ? (
                  <button
                    className="mini-btn"
                    onClick={() => setPergunta({
                      texto: `Bloquear ${p.nome}? A pessoa não vai mais conseguir ver o álbum.`,
                      sim: 'Sim, bloquear',
                      acao: () => mudarAcesso(p, true),
                    })}
                  >
                    🚫 Bloquear
                  </button>
                ) : (
                  <button className="mini-btn" onClick={() => mudarAcesso(p, false)}>✅ Liberar</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {pergunta && (
        <Confirmar
          texto={pergunta.texto}
          sim={pergunta.sim}
          onNao={() => setPergunta(null)}
          onSim={() => { pergunta.acao(); setPergunta(null) }}
        />
      )}
    </section>
  )
}
