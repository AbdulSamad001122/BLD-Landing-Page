import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/*
 * Clean URLs: the quiz lives at /quiz (not /quiz.html), the result page at /result.
 * On Vercel this is handled by "cleanUrls" in vercel.json; this plugin gives
 * the local dev server and `vite preview` the same behaviour.
 */
function cleanUrls() {
  const rewrite = (req, _res, next) => {
    const [path, query = ''] = req.url.split('?')
    if (path === '/quiz' || path === '/quiz/') req.url = '/quiz.html' + (query ? `?${query}` : '')
    if (path === '/result' || path === '/result/') req.url = '/result.html' + (query ? `?${query}` : '')
    next()
  }
  return {
    name: 'clean-urls',
    configureServer(server) { server.middlewares.use(rewrite) },
    configurePreviewServer(server) { server.middlewares.use(rewrite) },
  }
}

/*
 * Local /api/quiz-submit for `npm run dev` and `vite preview` (Vercel runs the real one in production).
 * Reads KAJABI_* from .env and runs in DRY RUN by default: it reads from Kajabi (token, form, fields, tag) and
 * answers with what it WOULD send, but submits, updates and tags nothing. Only KAJABI_LIVE_LOCAL=1 in .env makes a
 * local run write to Kajabi for real (for the agreed test send only).
 */
function localApi(mode) {
  const env = loadEnv(mode, __dirname, 'KAJABI_')
  const file = resolve(__dirname, 'api/quiz-submit.js')
  const use = (load) => async (req, res, next) => {
    if (req.url.split('?')[0] !== '/api/quiz-submit') return next()
    // LIVE_LOCAL / DRY_RUN are never copied into process.env from .env: loadEnv prefers process.env, so a copied
    // KAJABI_LIVE_LOCAL=1 would survive removing it from .env and keep the local server writing until a full restart
    const { KAJABI_LIVE_LOCAL: live, KAJABI_DRY_RUN: _dry, ...rest } = env
    Object.assign(process.env, rest)
    process.env.KAJABI_DRY_RUN = live === '1' ? '' : '1'
    res.status = (code) => { res.statusCode = code; return res }
    res.json = (body) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); return res }
    try {
      const mod = await load()
      await mod.default(req, res)
    } catch (e) {
      next(e)
    }
  }
  return {
    name: 'local-api',
    configureServer(server) { server.middlewares.use(use(() => server.ssrLoadModule(file))) },
    configurePreviewServer(server) { server.middlewares.use(use(() => import(pathToFileURL(file).href))) },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), cleanUrls(), localApi(mode)],
  server: { port: 5180, strictPort: true },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        quiz: resolve(__dirname, 'quiz.html'),       // the quiz, served at /quiz
        result: resolve(__dirname, 'result.html'),   // the result page, served at /result
      },
    },
  },
}))
