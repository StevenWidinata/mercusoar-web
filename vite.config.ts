import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // three.js lives in its own lazy chunk (the 3D sea), loaded after the page text
  build: { chunkSizeWarningLimit: 1000 },
})
