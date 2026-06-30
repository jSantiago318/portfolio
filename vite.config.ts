import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // base: '/' works for Vercel and for a user GitHub Pages repo (jSantiago318.github.io).
  // If you deploy to a PROJECT page (e.g. /portfolio/), set base: '/portfolio/'.
  plugins: [react(), tailwindcss()],
})
