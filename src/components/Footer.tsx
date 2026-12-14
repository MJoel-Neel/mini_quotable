const SOURCES = [
  { name: 'QuoteSlate', url: 'https://github.com/musheer360/QuoteSlate' },
  { name: 'DummyJSON', url: 'https://dummyjson.com/docs/quotes' },
  { name: 'allinoneapi', url: 'https://github.com/initMonte/all-in-one-api' },
]

export function Footer() {
  return (
    <footer className="colophon">
      <p>© 2026 MiniQuotable. All rights reserved.</p>
      <p>
        Quotes from{' '}
        {SOURCES.map((source, i) => (
          <span key={source.name}>
            {i > 0 && ', '}
            <a href={source.url} rel="noreferrer" target="_blank">
              {source.name}
            </a>
          </span>
        ))}
        . <a href="/third-party-licenses.txt">Licences</a>
      </p>
      <p className="shortcuts">
        Keys: <kbd>N</kbd> new, <kbd>←</kbd> previous, <kbd>C</kbd> copy, <kbd>S</kbd> share, <kbd>F</kbd> save,{' '}
        <kbd>P</kbd> pause
      </p>
    </footer>
  )
}
