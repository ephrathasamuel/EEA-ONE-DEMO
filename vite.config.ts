import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: { target: ['es2019', 'chrome80', 'safari13', 'firefox78'], cssTarget: ['chrome80', 'safari13', 'firefox78'] },
})
