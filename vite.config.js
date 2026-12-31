import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: ['chrome109', 'edge109', 'firefox115', 'safari15.4'],
  },
  server: {
    port: 5174,
    strictPort: true,
  },
})
