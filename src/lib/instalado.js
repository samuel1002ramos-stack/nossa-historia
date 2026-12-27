// "true" quando o site está aberto como aplicativo (ícone na tela inicial),
// e não dentro de uma aba do navegador.
export function estaInstalado() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(window.navigator.standalone) // iPhone antigo
  )
}
