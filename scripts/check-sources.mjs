// Tests each quote API from your machine and tells whether a browser would be allowed to read it.
// Usage: npm run check:sources [-- https://your-site.example]
const origin = process.argv[2] ?? 'http://localhost:5173'
const SOURCES = [
  ['QuoteSlate, quote', 'https://quoteslate.vercel.app/api/quotes/random'],
  ['QuoteSlate, authors', 'https://quoteslate.vercel.app/api/authors'],
  ['QuoteSlate, tags', 'https://quoteslate.vercel.app/api/tags'],
  ['DummyJSON', 'https://dummyjson.com/quotes/random'],
  ['allinoneapi', 'https://allinoneapi.vercel.app/quotes'],
]

console.log(`Origin tested: ${origin}\n`)
let problems = 0

for (const [name, url] of SOURCES) {
  try {
    const response = await fetch(url, { headers: { Origin: origin }, signal: AbortSignal.timeout(8000) })
    const allowed = response.headers.get('access-control-allow-origin')
    const cors = allowed === '*' || allowed === origin
    let readable = true
    await response.json().catch(() => (readable = false))
    const ok = response.ok && cors && readable
    if (!ok) problems++
    console.log(
      `${ok ? 'OK  ' : 'FAIL'} ${name}: HTTP ${response.status}, CORS ${cors ? 'allowed' : 'refused'}${readable ? '' : ', unreadable answer'}`,
    )
  } catch (error) {
    problems++
    console.log(`FAIL ${name}: unreachable (${error.cause?.code ?? error.name})`)
  }
}

console.log(problems ? `\n${problems} problem(s). The app will use its proxy or the next source.` : '\nAll sources answer.')
process.exitCode = problems ? 1 : 0
