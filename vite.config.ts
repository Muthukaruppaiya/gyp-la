import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Each page is its own file, so /about and /contact work on any host
  build: { rollupOptions: { input: ['index.html', 'about/index.html', 'contact/index.html'] } },
})
