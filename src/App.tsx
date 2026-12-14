import { useCallback, useEffect, useState } from 'react'
import type { CatalogKind } from './api/catalog.ts'
import { Actions } from './components/Actions.tsx'
import { Footer } from './components/Footer.tsx'
import { Header } from './components/Header.tsx'
import { LibrarySheet } from './components/LibrarySheet.tsx'
import { PickerSheet } from './components/PickerSheet.tsx'
import { QuoteStage } from './components/QuoteStage.tsx'
import { Settings } from './components/Settings.tsx'
import { QuoteProvider } from './context/QuoteProvider.tsx'
import { useAutoRefresh } from './hooks/useAutoRefresh.ts'
import { usePageHidden } from './hooks/usePageHidden.ts'
import { useQuote } from './hooks/useQuote.ts'
import { useShortcuts } from './hooks/useShortcuts.ts'
import { INTERVALS } from './lib/intervals.ts'
import { downloadBlob, renderQuoteImage } from './lib/quoteImage.ts'
import { formatQuote } from './lib/quotes.ts'
import { copyText, shareQuote } from './lib/share.ts'
import { readJson, writeJson } from './lib/storage.ts'

const INTERVAL_KEY = 'mini-quotable-interval'
const isInterval = (value: unknown): value is number => INTERVALS.some((i) => i.seconds === value)

type Panel = CatalogKind | 'library' | null

function Studio() {
  const { quote, isLoading, revision, canGoForward, newQuote, previous, toggleFavorite, isFavorite } = useQuote()
  const [panel, setPanel] = useState<Panel>(null)
  const [seconds, setSeconds] = useState(() => readJson(INTERVAL_KEY, 60, isInterval))
  const [paused, setPaused] = useState(false)
  const [toast, setToast] = useState('')
  const hidden = usePageHidden()

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(id)
  }, [toast])

  const countdown = useAutoRefresh({
    seconds,
    // Never pull the page away from someone who is choosing or re-reading.
    paused: paused || hidden || isLoading || panel !== null || canGoForward,
    resetKey: revision,
    onElapsed: newQuote,
  })

  const copy = async () => {
    if (quote) setToast((await copyText(formatQuote(quote))) ? 'Quote copied' : 'Copy is blocked by the browser')
  }

  const share = async () => {
    if (!quote) return
    const result = await shareQuote(quote)
    if (result === 'copied') setToast('Sharing is not available here: quote copied instead')
    if (result === 'failed') setToast('This quote could not be shared')
  }

  const image = async () => {
    if (!quote) return
    try {
      downloadBlob(await renderQuoteImage(quote), 'miniquotable.png')
      setToast('Image downloaded')
    } catch {
      setToast('The image could not be created')
    }
  }

  const save = () => {
    if (!quote) return
    toggleFavorite(quote)
    setToast(isFavorite ? 'Removed from your quotes' : 'Saved to your quotes')
  }

  useShortcuts({
    n: () => !isLoading && newQuote(),
    ArrowLeft: previous,
    c: () => void copy(),
    s: () => void share(),
    f: save,
    p: () => setPaused((value) => !value),
  })

  const close = useCallback(() => setPanel(null), [])

  return (
    <div className="shell">
      <Header onOpenLibrary={() => setPanel('library')} />

      <main className="stage">
        <div className="niche" aria-hidden>
          <img src="/bust.webp" alt="" width="420" height="644" />
        </div>

        <div className="column">
          <QuoteStage />
          <Settings
            seconds={seconds}
            paused={paused}
            remaining={countdown.remaining}
            progress={countdown.progress}
            onSeconds={(next) => {
              setSeconds(next)
              writeJson(INTERVAL_KEY, next)
            }}
            onTogglePause={() => setPaused((value) => !value)}
            onPick={setPanel}
          />
          <Actions onCopy={copy} onShare={share} onImage={image} />
        </div>
      </main>

      <Footer />

      {(panel === 'tag' || panel === 'author') && <PickerSheet kind={panel} onClose={close} />}
      {panel === 'library' && <LibrarySheet onClose={close} onNotify={setToast} />}

      <p className="snackbar" role="status">
        {toast}
      </p>
    </div>
  )
}

export default function App() {
  return (
    <QuoteProvider>
      <Studio />
    </QuoteProvider>
  )
}
