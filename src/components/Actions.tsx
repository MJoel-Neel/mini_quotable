import { ArrowLeft, ArrowRight, Copy, Heart, ImageDown, Share2 } from 'lucide-react'
import { useQuote } from '../hooks/useQuote.ts'

interface Props {
  onCopy: () => void
  onShare: () => void
  onImage: () => void
}

export function Actions({ onCopy, onShare, onImage }: Props) {
  const { quote, isLoading, isFavorite, canGoBack, canGoForward, newQuote, previous, forward, toggleFavorite } =
    useQuote()

  return (
    <div className="actions">
      <div className="actions-move">
        <button type="button" className="icon-button" onClick={previous} disabled={!canGoBack} aria-label="Previous quote">
          <ArrowLeft aria-hidden />
        </button>
        <button type="button" className="primary" onClick={newQuote} disabled={isLoading}>
          {isLoading ? 'Loading…' : 'New quote'}
        </button>
        <button type="button" className="icon-button" onClick={forward} disabled={!canGoForward} aria-label="Next quote in history">
          <ArrowRight aria-hidden />
        </button>
      </div>
      <div className="actions-keep">
        <button type="button" className="text-button" onClick={onCopy} disabled={!quote}>
          <Copy aria-hidden />
          Copy
        </button>
        <button type="button" className="text-button" onClick={onShare} disabled={!quote}>
          <Share2 aria-hidden />
          Share
        </button>
        <button
          type="button"
          className="text-button"
          aria-pressed={isFavorite}
          onClick={() => quote && toggleFavorite(quote)}
          disabled={!quote}
        >
          <Heart aria-hidden fill={isFavorite ? 'currentColor' : 'none'} />
          {isFavorite ? 'Saved' : 'Save'}
        </button>
        <button type="button" className="text-button" onClick={onImage} disabled={!quote}>
          <ImageDown aria-hidden />
          Image
        </button>
      </div>
    </div>
  )
}
