import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
  tailwindcss(),
  ],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        contentScript: resolve(__dirname, 'src/contentScript.js') // ✅ Include content script
      },
      output: {
        entryFileNames: '[name].js' // So it builds as contentScript.js
      }
    },
    emptyOutDir: true
  }
})
