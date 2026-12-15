import type { Quote } from '../types.ts'
import type { Theme } from './themes.ts'

const SIZE = 1080
const MARGIN = 96

/** Split text into lines no wider than maxWidth. */
export function wrapLines(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next) > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

/** Draw the quote as a quiet square card in the chosen colour base. */
export async function renderQuoteImage(quote: Quote, theme: Theme): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')

  await Promise.all([document.fonts.load('500 64px Alegreya'), document.fonts.load('400 36px "Alegreya Sans"')])
  const bust = await loadImage('/bust.webp')

  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, SIZE, SIZE)

  const width = SIZE - MARGIN * 2
  const maxHeight = 560
  let fontSize = 72
  let lines: string[]
  do {
    ctx.font = `500 ${fontSize}px Alegreya, serif`
    lines = wrapLines(`“${quote.content}”`, width, (s) => ctx.measureText(s).width)
    if (lines.length * fontSize * 1.25 <= maxHeight) break
    fontSize -= 4
  } while (fontSize > 28)

  ctx.textBaseline = 'top'
  ctx.fillStyle = theme.ink
  lines.forEach((line, i) => ctx.fillText(line, MARGIN, MARGIN + i * fontSize * 1.25))

  // A small arched niche in a pale tone echoes the page without shouting.
  const niche = { x: SIZE - 360, y: SIZE - 360, width: 264, height: 360 }
  ctx.fillStyle = theme.surface
  ctx.beginPath()
  ctx.arc(niche.x + niche.width / 2, niche.y + niche.width / 2, niche.width / 2, Math.PI, 0)
  ctx.lineTo(niche.x + niche.width, niche.y + niche.height)
  ctx.lineTo(niche.x, niche.y + niche.height)
  ctx.fill()
  if (bust) {
    const height = 300
    const bustWidth = (bust.width / bust.height) * height
    ctx.drawImage(bust, niche.x + (niche.width - bustWidth) / 2, SIZE - height, bustWidth, height)
  }

  ctx.fillStyle = theme.accent
  ctx.fillRect(MARGIN, SIZE - MARGIN - 150, 64, 5)
  ctx.font = '700 40px "Alegreya Sans", sans-serif'
  ctx.fillText(quote.author, MARGIN, SIZE - MARGIN - 116, niche.x - MARGIN - 40)
  ctx.fillStyle = theme.ink
  ctx.font = '400 30px "Alegreya Sans", sans-serif'
  ctx.fillText('MiniQuotable', MARGIN, SIZE - MARGIN - 44)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Image export failed'))), 'image/png'),
  )
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
