import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

const SEIS_HORAS = 6 * 60 * 60

// Lê e grava as fotos, mensagens e a linha do tempo no banco online (Supabase).
// Os itens saem no mesmo formato que as telas já usavam.
export function useDados(usuarioId) {
  const [fotos, setFotos] = useState([])
  const [mensagens, setMensagens] = useState([])
  const [eventos, setEventos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const ultimo = useRef(0)

  const carregar = useCallback(async () => {
    try {
      const [f, m, e] = await Promise.all([
        supabase.from('fotos')
          .select('id, arquivo, quem, ano, mes, criado_em, autor_id, perfis(nome)')
          .order('criado_em', { ascending: false }),
        supabase.from('mensagens')
          .select('id, texto, criado_em, autor_id, perfis(nome)')
          .order('criado_em', { ascending: false }),
        supabase.from('eventos')
          .select('id, ordem, quando, titulo, texto')
          .order('ordem').order('criado_em'),
      ])
      if (f.error || m.error || e.error) throw new Error('leitura')

      // As fotos ficam num armazenamento privado: pedimos "links temporários" para mostrá-las.
      const links = {}
      if (f.data.length) {
        const { data } = await supabase.storage
          .from('fotos').createSignedUrls(f.data.map((x) => x.arquivo), SEIS_HORAS)
        ;(data || []).forEach((u) => { if (u.signedUrl) links[u.path] = u.signedUrl })
      }

      setFotos(f.data.map((x) => ({
        id: x.id,
        arquivo: x.arquivo,
        src: links[x.arquivo] || '',
        autor: x.perfis?.nome || '',
        autor_id: x.autor_id,
        data: x.criado_em,
        quem: x.quem || '',
        quando: { mes: x.mes, ano: x.ano },
      })))
      setMensagens(m.data.map((x) => ({
        id: x.id,
        text: x.texto,
        name: x.perfis?.nome || '',
        autor_id: x.autor_id,
        data: x.criado_em,
      })))
      setEventos(e.data)
      setFalhou(false)
      ultimo.current = Date.now()
    } catch {
      setFalhou(true)
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    if (!usuarioId) return undefined
    carregar()
    // Quando a pessoa volta para o app depois de um tempo, atualiza (e renova os links das fotos).
    const aoVoltar = () => {
      if (document.visibilityState === 'visible' && Date.now() - ultimo.current > 60000) carregar()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [usuarioId, carregar])

  // ---------- FOTOS ----------
  // lista: [{ src (foto reduzida em texto), quem, mes, ano }]
  async function adicionarFotos(lista) {
    try {
      for (const f of lista) {
        const blob = await (await fetch(f.src)).blob()
        const caminho = `${usuarioId}/${crypto.randomUUID()}.jpg`
        const { error: eu } = await supabase.storage
          .from('fotos').upload(caminho, blob, { contentType: 'image/jpeg' })
        if (eu) throw eu
        const { error: ei } = await supabase.from('fotos').insert({
          arquivo: caminho,
          quem: f.quem || null,
          ano: f.ano ? Number(f.ano) : null,
          mes: f.mes ? Number(f.mes) : null,
        })
        if (ei) {
          await supabase.storage.from('fotos').remove([caminho])
          throw ei
        }
      }
      await carregar()
      return true
    } catch {
      await carregar()
      return false
    }
  }

  async function apagarFoto(foto) {
    const { data, error } = await supabase.from('fotos').delete().eq('id', foto.id).select('id')
    if (error || !data?.length) return false
    await supabase.storage.from('fotos').remove([foto.arquivo])
    await carregar()
    return true
  }

  // ---------- MENSAGENS ----------
  async function adicionarMensagem(texto) {
    const { error } = await supabase.from('mensagens').insert({ texto })
    if (error) return false
    await carregar()
    return true
  }

  async function apagarMensagem(id) {
    const { data, error } = await supabase.from('mensagens').delete().eq('id', id).select('id')
    if (error || !data?.length) return false
    await carregar()
    return true
  }

  // ---------- LINHA DO TEMPO (só o administrador consegue; o banco confere) ----------
  async function salvarEvento(ev) {
    const campos = { quando: ev.quando, titulo: ev.titulo, texto: ev.texto }
    let r
    if (ev.id) {
      r = await supabase.from('eventos').update(campos).eq('id', ev.id).select('id')
    } else {
      const ordem = eventos.reduce((m, x) => Math.max(m, x.ordem), 0) + 1
      r = await supabase.from('eventos').insert({ ...campos, ordem }).select('id')
    }
    if (r.error || !r.data?.length) return false
    await carregar()
    return true
  }

  async function excluirEvento(id) {
    const { data, error } = await supabase.from('eventos').delete().eq('id', id).select('id')
    if (error || !data?.length) return false
    await carregar()
    return true
  }

  async function moverEvento(indice, direcao) {
    const alvo = indice + direcao
    if (alvo < 0 || alvo >= eventos.length) return false
    const lista = [...eventos]
    ;[lista[indice], lista[alvo]] = [lista[alvo], lista[indice]]
    // renumera 1, 2, 3... e grava só o que mudou
    const mudou = lista
      .map((x, i) => ({ id: x.id, ordem: i + 1, antes: x.ordem }))
      .filter((x) => x.ordem !== x.antes)
    const res = await Promise.all(
      mudou.map((x) => supabase.from('eventos').update({ ordem: x.ordem }).eq('id', x.id).select('id'))
    )
    await carregar()
    return res.every((r) => !r.error && r.data?.length)
  }

  return {
    fotos, mensagens, eventos, carregando, falhou, recarregar: carregar,
    adicionarFotos, apagarFoto, adicionarMensagem, apagarMensagem,
    salvarEvento, excluirEvento, moverEvento,
  }
}
