// O link pessoal é  SITE/#convite=<64 letras e números>.
// O pedaço depois do "#" nunca vai para servidor nenhum.
const PADRAO_CONVITE = /[#&]convite=([a-f0-9]{64})(?![a-f0-9])/i

// Acha o código dentro de qualquer texto: o link sozinho ou a mensagem
// inteira do WhatsApp. Devolve null se não houver um link válido ali.
export function extrairCodigo(texto) {
  const m = String(texto ?? '').match(PADRAO_CONVITE)
  return m ? m[1].toLowerCase() : null
}
