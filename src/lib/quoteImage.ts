import type { Quote } from '../types.ts'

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

/** Draw the quote as a square card in the colours of the current theme. */
export async function renderQuoteImage(quote: Quote): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')

  const styles = getComputedStyle(document.documentElement)
  const color = (name: string) => styles.getPropertyValue(name).trim()

  await Promise.all([document.fonts.load('500 64px Alegreya'), document.fonts.load('400 36px "Alegreya Sans"')])
  const bust = await loadImage('/bust.webp')

  ctx.fillStyle = color('--color-primary')
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = color('--color-primary-content')

  const width = SIZE - MARGIN * 2
  const maxHeight = 620
  let fontSize = 76
  let lines: string[]
  do {
    ctx.font = `500 ${fontSize}px Alegreya, serif`
    lines = wrapLines(`“${quote.content}”`, width, (s) => ctx.measureText(s).width)
    if (lines.length * fontSize * 1.25 <= maxHeight) break
    fontSize -= 4
  } while (fontSize > 28)

  ctx.textBaseline = 'top'
  lines.forEach((line, i) => ctx.fillText(line, MARGIN, MARGIN + i * fontSize * 1.25))

  ctx.font = '700 40px "Alegreya Sans", sans-serif'
  ctx.fillText(quote.author, MARGIN, SIZE - MARGIN - 110, width - 260)
  ctx.font = '400 30px "Alegreya Sans", sans-serif'
  ctx.fillText('MiniQuotable', MARGIN, SIZE - MARGIN - 40)

  if (bust) {
    const height = 320
    const bustWidth = (bust.width / bust.height) * height
    ctx.drawImage(bust, SIZE - bustWidth - 56, SIZE - height, bustWidth, height)
  }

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
