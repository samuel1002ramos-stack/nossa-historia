export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

// "21 de dezembro de 2026"
export function formatarData(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Quando a foto foi TIRADA: { mes: 12, ano: 2018 } -> "Dezembro de 2018"
export function rotuloQuando(q) {
  if (!q || !q.ano) return ''
  return q.mes ? `${MESES[q.mes - 1]} de ${q.ano}` : String(q.ano)
}

// Ano de uma foto (da data em que foi tirada; se não tiver, de quando foi enviada)
export function anoDaFoto(p) {
  if (p.quando && p.quando.ano) return p.quando.ano
  return p.data ? new Date(p.data).getFullYear() : null
}
