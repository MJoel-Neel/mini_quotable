// Renders every PNG icon from public/favicon.svg, and the social preview image.
// Usage: npm run icons   (needs: npx playwright install chromium)
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const svg = readFileSync('public/favicon.svg', 'utf8')
const bust = `data:image/webp;base64,${readFileSync('public/bust.webp').toString('base64')}`
const data = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

const browser = await chromium.launch()
const page = await browser.newPage()

async function shot(file, width, height, body) {
  await page.setViewportSize({ width, height })
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:${width}px;height:${height}px;overflow:hidden}</style>${body}`)
  await page.screenshot({ path: `public/${file}` })
}

for (const [file, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await shot(file, size, size, `<img src="${data}" width="${size}" height="${size}">`)
}
// Maskable icon: the drawing stays inside the safe zone.
await shot('icon-maskable.png', 512, 512, `<div style="background:#2f4b8f;width:512px;height:512px;display:grid;place-items:center"><img src="${data}" width="380" height="380"></div>`)

const font = (weight) =>
  `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/alegreya/files/alegreya-latin-${weight}-normal.woff2`).toString('base64')}`
await shot('og.png', 1200, 630, `
  <style>@font-face{font-family:A;font-weight:500;src:url(${font(500)})}
  body{background:#f2f6fc;color:#17233f;font-family:A,serif;font-weight:500}
  .n{position:absolute;left:80px;bottom:0;width:380px;height:560px;background:#2f4b8f;border-radius:999px 999px 0 0;overflow:hidden}
  .n img{position:absolute;bottom:-20px;left:30px;width:320px}
  h1{position:absolute;left:530px;top:190px;font-size:88px;font-weight:500}
  p{position:absolute;left:534px;top:320px;width:560px;font-size:42px;line-height:1.3}</style>
  <div class="n"><img src="${bust}"></div><h1>MiniQuotable</h1><p>Random quotes to read, keep and share.</p>`)

await browser.close()
writeFileSync('public/robots.txt', 'User-agent: *\nAllow: /\n')
console.log('Icons written to public/')
