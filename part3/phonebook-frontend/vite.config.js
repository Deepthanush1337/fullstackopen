import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// the build goes straight into the backend, which serves it as static files
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../phonebook-backend/dist',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
