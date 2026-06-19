import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // Cuando hagamos una petición que empiece con /api-sri, Vite la interceptará
      '/api-sri': {
        target: 'https://srienlinea.sri.gob.ec', // El servidor real del SRI
        changeOrigin: true, // Engañamos al SRI para que crea que somos de su mismo dominio
        secure: false, // Ignora si hay problemas menores con el certificado SSL del SRI
        rewrite: (path) => path.replace(/^\/api-sri/, '') // Limpiamos la URL antes de enviarla
      }
    }
  }
})