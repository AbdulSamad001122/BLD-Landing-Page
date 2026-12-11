import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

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

export default defineConfig({
  plugins: [react(), cleanUrls()],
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
})
