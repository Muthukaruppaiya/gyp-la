import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Lets the contact form on localhost save to the live Gypsy Desk
      '/desk': {
        target: 'https://desk.gypsycoders.in',
        changeOrigin: true,
        headers: { origin: 'https://gypsycoders.in' },
        rewrite: (path) => path.replace(/^\/desk/, ''),
      },
    },
  },
  // Each page is its own file, so /about and /contact work on any host
  build: { rollupOptions: { input: ['index.html', 'about/index.html', 'contact/index.html'] } },
})
