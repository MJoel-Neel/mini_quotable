import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Canonical URL, absolute social image and sitemap need the public address of the site.
 * It comes from VITE_SITE_URL (or Vercel's production domain); without it they are left out
 * rather than pointing to a made-up domain.
 */
export function seo(siteUrl: string | undefined): Plugin {
  const base = siteUrl?.trim().replace(/\/+$/, '')
  let outDir = 'dist'

  return {
    name: 'mini-quotable-seo',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir)
    },
    transformIndexHtml(html) {
      if (!base) return html
      return html
        .replace('content="/og.png"', `content="${base}/og.png"`)
        .replace(
          '</head>',
          `  <link rel="canonical" href="${base}/" />\n    <meta property="og:url" content="${base}/" />\n  </head>`,
        )
    },
    closeBundle() {
      if (!base) return
      const robots = join(outDir, 'robots.txt')
      writeFileSync(robots, `${readFileSync(robots, 'utf8').trim()}\n\nSitemap: ${base}/sitemap.xml\n`)
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc></url>\n</urlset>\n`,
      )
    },
  }
}
