import { useState } from 'react'

// Guarda dados no navegador (igual ao HTML original).
// NA ETAPA 3 vamos trocar isto pelo Supabase, para todos verem as mesmas coisas.
export function useLocalStorage(chave, valorInicial) {
  const [valor, setValor] = useState(() => {
    try {
      const salvo = localStorage.getItem(chave)
      return salvo ? JSON.parse(salvo) : valorInicial
    } catch {
      return valorInicial
    }
  })

  // Retorna false se o navegador estiver sem espaço
  function salvar(novo) {
    try {
      localStorage.setItem(chave, JSON.stringify(novo))
      setValor(novo)
      return true
    } catch {
      return false
    }
  }

  return [valor, salvar]
}
