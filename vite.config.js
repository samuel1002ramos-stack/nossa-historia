import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' faz o site funcionar em qualquer endereço do GitHub Pages,
// não importa o nome do repositório.
export default defineConfig({
  plugins: [react()],
  base: './',
})
