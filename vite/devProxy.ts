import type { Connect, Plugin } from 'vite'
import { GET } from '../api/proxy.ts'

/** Serves /api/proxy with "npm run dev" and "npm run preview", using the same code as in production. */
export function devProxy(): Plugin {
  const handler: Connect.NextHandleFunction = async (request, response) => {
    if (request.method !== 'GET') {
      response.statusCode = 405
      return response.end()
    }
    const answer = await GET(new Request(new URL(request.url ?? '/', 'http://localhost')))
    response.statusCode = answer.status
    answer.headers.forEach((value, key) => response.setHeader(key, value))
    response.end(await answer.text())
  }

  return {
    name: 'mini-quotable-dev-proxy',
    configureServer: (server) => void server.middlewares.use('/api/proxy', handler),
    configurePreviewServer: (server) => void server.middlewares.use('/api/proxy', handler),
  }
}
