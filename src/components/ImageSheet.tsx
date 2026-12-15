import { useEffect, useState } from 'react'
import { downloadBlob, renderQuoteImage } from '../lib/quoteImage.ts'
import { themeById, type ThemeId } from '../lib/themes.ts'
import type { Quote } from '../types.ts'
import { Sheet } from './Sheet.tsx'
import { Swatches } from './Swatches.tsx'

interface Props {
  quote: Quote
  initialTheme: ThemeId
  onClose: () => void
  onNotify: (message: string) => void
}

export function ImageSheet({ quote, initialTheme, onClose, onNotify }: Props) {
  const [theme, setTheme] = useState(initialTheme)
  const [card, setCard] = useState<{ theme: ThemeId; blob: Blob; url: string } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    let url = ''
    renderQuoteImage(quote, themeById(theme)).then(
      (blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setCard({ theme, blob, url })
        setFailed(false)
      },
      () => !cancelled && setFailed(true),
    )
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [quote, theme])

  const ready = card?.theme === theme ? card : null

  return (
    <Sheet title="Image of this quote" onClose={onClose}>
      {card && <img className="preview" src={card.url} alt={`Preview: ${quote.content} — ${quote.author}`} />}
      <p className="hint" role="status">
        {failed ? 'The image could not be created.' : !ready ? 'Drawing…' : ''}
      </p>
      <Swatches legend="Image colour" value={theme} onChange={setTheme} />
      <button
        type="button"
        className="primary"
        disabled={!ready}
        onClick={() => {
          if (!ready) return
          downloadBlob(ready.blob, 'miniquotable.png')
          onNotify('Image downloaded')
          onClose()
        }}
      >
        Download image
      </button>
    </Sheet>
  )
}
