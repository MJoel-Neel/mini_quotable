import { useState } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import { useQuote } from '../hooks/useQuote.ts'
import { copyText } from '../lib/share.ts'
import { formatQuote } from '../lib/quotes.ts'
import { Sheet } from './Sheet.tsx'

interface Props {
  onClose: () => void
  onNotify: (message: string) => void
}

export function LibrarySheet({ onClose, onNotify }: Props) {
  const { favorites, history, show, toggleFavorite, clearHistory } = useQuote()
  const [tab, setTab] = useState<'saved' | 'history'>('saved')
  const [status, setStatus] = useState('')
  const items = tab === 'saved' ? favorites : [...history].reverse()

  return (
    <Sheet title="Your quotes" onClose={onClose}>
      <div className="switcher">
        <button type="button" aria-pressed={tab === 'saved'} onClick={() => setTab('saved')}>
          Saved ({favorites.length})
        </button>
        <button type="button" aria-pressed={tab === 'history'} onClick={() => setTab('history')}>
          History ({history.length})
        </button>
      </div>

      {items.length === 0 && (
        <p className="hint">
          {tab === 'saved' ? 'Nothing saved yet. Press “Save” on a quote to keep it here.' : 'No quote seen yet.'}
        </p>
      )}

      <ul className="library">
        {items.map((quote) => (
          <li key={`${quote.author}:${quote.content}`}>
            <button
              type="button"
              className="library-quote"
              onClick={() => {
                show(quote)
                onClose()
              }}
            >
              <span>{quote.content}</span>
              <span className="library-author">{quote.author}</span>
            </button>
            <div className="library-actions">
              <button
                type="button"
                className="icon-button"
                aria-label={`Copy the quote by ${quote.author}`}
                onClick={async () => {
                  const message = (await copyText(formatQuote(quote))) ? 'Quote copied' : 'Copy is blocked by the browser'
                  setStatus(message)
                  onNotify(message)
                }}
              >
                <Copy aria-hidden />
              </button>
              {tab === 'saved' && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Remove the quote by ${quote.author}`}
                  onClick={() => toggleFavorite(quote)}
                >
                  <Trash2 aria-hidden />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className="hint" role="status">{status}</p>
      {tab === 'history' && history.length > 1 && (
        <button type="button" className="text-button" onClick={clearHistory}>
          Clear history
        </button>
      )}
    </Sheet>
  )
}
