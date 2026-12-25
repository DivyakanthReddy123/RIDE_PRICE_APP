import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleParseRide } from './server/parseRide.js'

// Serves the Vercel Function in api/parse-ride.js from `npm run dev` and
// `npm run preview` too, so the app works locally without the Vercel CLI.
// The key comes from .env.local and stays on this local server.
function rideApiOnLocalServers(apiKey) {
  async function middleware(req, res, next) {
    if (req.url?.split('?')[0] !== '/api/parse-ride') return next()

    try {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)

      const request = new Request(new URL(req.url, 'http://localhost'), {
        method: req.method,
        headers: { 'Content-Type': req.headers['content-type'] ?? '' },
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
      })
      const response = await handleParseRide(request, apiKey)

      res.statusCode = response.status
      response.headers.forEach((value, name) => res.setHeader(name, value))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      next(error)
    }
  }

  return {
    name: 'ride-api-on-local-servers',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The '' prefix loads non-VITE_ variables too; they are only used above,
  // never exposed to the browser.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), rideApiOnLocalServers(env.GEMINI_API_KEY)],
  }
})
