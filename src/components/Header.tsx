import { Bookmark, Moon, Palette, Sun } from 'lucide-react'

interface Props {
  isDark: boolean
  onToggleTheme: () => void
  onOpenColors: () => void
  onOpenLibrary: () => void
}

export function Header({ isDark, onToggleTheme, onOpenColors, onOpenLibrary }: Props) {

  return (
    <header className="masthead">
      <h1 className="brand">
        <img src="/bust-small.webp" alt="" width="22" height="34" />
        MiniQuotable
        <span className="sr-only">, random quote generator</span>
      </h1>
      <div className="masthead-tools">
        <button type="button" className="text-button" onClick={onOpenLibrary}>
          <Bookmark aria-hidden />
          <span>Your quotes</span>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </button>
        <button type="button" className="text-button" onClick={onOpenColors}>
          <Palette aria-hidden />
          <span>Colours</span>
        </button>
      </div>
    </header>
  )
}
