import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

function portalRedirects(server: ViteDevServer | PreviewServer) {
  server.middlewares.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const url = new URL(req.url || '/', 'http://localhost')
    if (!/^\/admin(?:\/|$)/i.test(url.pathname) && !['/portal.html', '/portal/'].includes(url.pathname)) return next()
    res.writeHead(308, { Location: '/portal' + url.search })
    res.end()
  })
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && process.env.VERCEL_ENV === 'production') {
    const origin = loadEnv(mode, process.cwd(), 'VITE_').VITE_STRAPI_URL?.trim()
    if (origin) {
      const url = URL.canParse(origin) ? new URL(origin) : null
      if (!url || url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password ||
          /^(?:localhost\.?|127\.|0\.0\.0\.0$|\[::1\]$)/i.test(url.hostname)) {
        throw new Error('Configura VITE_STRAPI_URL en Vercel con el origen HTTPS de Strapi, sin /api.')
      }
    }
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      { name: 'portal-redirects', configureServer: portalRedirects, configurePreviewServer: portalRedirects },
    ],
    build: {
      rollupOptions: { input: { landing: 'index.html', portal: 'portal.html' } },
    },
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
    assetsInclude: ['**/*.svg', '**/*.csv'],
  }
})
