import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './' — сайт работает и локально, и на GitHub Pages (используется hash-роутинг)
export default defineConfig({
  base: './',
  plugins: [vue()],
  server: { port: 5173 },
})
