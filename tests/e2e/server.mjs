// Serves dist/ with the headers of vercel.json, so the tests also exercise the security policy.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml' }
const [{ headers }] = JSON.parse(await readFile('vercel.json', 'utf8')).headers

createServer(async (request, response) => {
  let path = normalize(new URL(request.url, 'http://x').pathname)
  if (!extname(path)) path = '/index.html'
  try {
    const body = await readFile(join('dist', path))
    for (const { key, value } of headers) response.setHeader(key, value)
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
    response.end(body)
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(4173)
