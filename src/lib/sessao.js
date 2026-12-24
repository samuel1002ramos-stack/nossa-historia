import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'
import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js'

// ---------- login pelo link pessoal ----------
// O link é  SITE/#convite=<64 letras e números>. O pedaço depois do "#" nunca vai para servidor nenhum.
const PADRAO = /[#&]convite=([a-f0-9]{64})/i

const temLink = () => window.location.hash.startsWith('#convite')
const lerCodigo = () => {
  const m = window.location.hash.match(PADRAO)
  return m ? m[1].toLowerCase() : null
}
const limparLink = () =>
  window.history.replaceState(null, '', window.location.pathname + window.location.search)

async function trocarCodigoPorLogin(codigo) {
  let resp
  try {
    resp = await fetch(`${SUPABASE_URL}/functions/v1/entrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_CHAVE },
      body: JSON.stringify({ codigo }),
    })
  } catch {
    return { erro: 'rede' }
  }
  const corpo = await resp.json().catch(() => ({}))
  if (!resp.ok || !corpo.access_token) {
    return { erro: corpo.erro || 'falha' }
  }
  const { error } = await supabase.auth.setSession({
    access_token: corpo.access_token,
    refresh_token: corpo.refresh_token,
  })
  return error ? { erro: 'falha' } : { ok: true }
}

// Quem é a pessoa que está logada neste aparelho?
async function carregarPerfil() {
  const { data: s } = await supabase.auth.getSession()
  const uid = s?.session?.user?.id
  if (!uid) return { motivo: 'sem_login' }
  const { data, error } = await supabase
    .from('perfis').select('id, nome, papel, ativo').eq('id', uid).maybeSingle()
  if (error) return { motivo: 'rede' }
  if (!data) {
    await supabase.auth.signOut()
    return { motivo: 'link_invalido' }
  }
  if (!data.ativo) {
    await supabase.auth.signOut()
    return { motivo: 'bloqueado' }
  }
  return { perfil: data }
}

async function iniciar() {
  if (temLink()) {
    const codigo = lerCodigo()
    const r = codigo ? await trocarCodigoPorLogin(codigo) : { erro: 'link_invalido' }
    if (r.erro === 'rede') return { fase: 'erro', motivo: 'rede' } // mantém o link para tentar de novo
    limparLink()
    if (r.erro) {
      // Link velho, mas esta pessoa já está logada? Então segue normalmente.
      const atual = await carregarPerfil()
      if (atual.perfil) return { fase: 'ok', ...atual.perfil }
      return { fase: 'erro', motivo: r.erro }
    }
  }
  const r = await carregarPerfil()
  if (r.perfil) return { fase: 'ok', ...r.perfil }
  return { fase: 'erro', motivo: r.motivo }
}

// Guarda o resultado para não repetir o login quando o React roda o efeito duas vezes (modo de teste).
let inicio = null

export function useSessao() {
  const [estado, setEstado] = useState({ fase: 'carregando' })

  useEffect(() => {
    let vivo = true
    ;(inicio ??= iniciar()).then((e) => vivo && setEstado(e))
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') {
        setEstado((antes) => (antes.fase === 'erro' ? antes : { fase: 'erro', motivo: 'saiu' }))
      }
    })
    return () => {
      vivo = false
      data.subscription.unsubscribe()
    }
  }, [])

  const sair = async () => {
    await supabase.auth.signOut()
    setEstado({ fase: 'erro', motivo: 'saiu' })
  }

  return { estado, sair }
}
