import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Redesign app: lives beside the current site and never touches its build.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3100,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
