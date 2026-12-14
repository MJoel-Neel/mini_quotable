import { Bookmark, Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme.ts'
import { THEMES, type ThemeId } from '../lib/themes.ts'

export function Header({ onOpenLibrary }: { onOpenLibrary: () => void }) {
  const { theme, isDark, choose, toggle } = useTheme()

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
          onClick={toggle}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </button>
        <select className="field" aria-label="Theme" value={theme} onChange={(e) => choose(e.target.value as ThemeId)}>
          {THEMES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
    </header>
  )
}
