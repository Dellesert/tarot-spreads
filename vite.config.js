import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' — относительные пути к ассетам, сайт работает и в корне,
// и в подпапке GitHub Pages (https://<user>.github.io/tarot-spreads/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
