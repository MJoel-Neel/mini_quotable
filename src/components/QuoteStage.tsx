import { useQuote } from '../hooks/useQuote.ts'
import type { SourceId } from '../types.ts'

const SOURCE_NAMES: Record<SourceId, string> = {
  quoteslate: 'QuoteSlate',
  dummyjson: 'DummyJSON',
  allinoneapi: 'allinoneapi',
  reserve: 'the built-in reserve (no online source answered)',
}

const sizeOf = (length: number) => (length > 220 ? 'long' : length > 110 ? 'medium' : 'short')

export function QuoteStage() {
  const { quote, isLoading, error, filter, newQuote, setFilter } = useQuote()

  return (
    <section className="page" aria-busy={isLoading}>
      {error && (
        <div className="notice" role="alert">
          <p>{error}</p>
          <button type="button" className="text-button" onClick={newQuote}>
            Try again
          </button>
          {filter.type !== 'random' && (
            <button type="button" className="text-button" onClick={() => setFilter({ type: 'random' })}>
              Back to all quotes
            </button>
          )}
        </div>
      )}

      {!quote ? (
        !error && (
          <div className="ghost-lines" role="status">
            <span className="sr-only">Loading a quote</span>
            <i />
            <i />
            <i />
          </div>
        )
      ) : (
        <figure className={isLoading ? 'entry is-stale' : 'entry'}>
          <span className="key">#content</span>
          <blockquote className={`quote quote-${sizeOf(quote.content.length)}`} aria-live="polite">
            <p>{quote.content}</p>
          </blockquote>

          <span className="key">#author</span>
          <figcaption>
            <button
              type="button"
              className="author"
              title={`More by ${quote.author}`}
              disabled={quote.author === 'Unknown'}
              onClick={() => setFilter({ type: 'author', value: quote.author })}
            >
              {quote.author}
            </button>
          </figcaption>

          {quote.tags.length > 0 && (
            <>
              <span className="key">#tags</span>
              <ul className="tags">
                {quote.tags.map((tag) => (
                  <li key={tag}>
                    <button type="button" title={`More about ${tag}`} onClick={() => setFilter({ type: 'tag', value: tag })}>
                      {tag}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </figure>
      )}

      {quote && <p className="source">From {SOURCE_NAMES[quote.source]}</p>}
    </section>
  )
}
