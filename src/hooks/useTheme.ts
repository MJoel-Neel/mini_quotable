import { useEffect, useState } from 'react'
import { resolveTheme, THEMES, type ThemeId } from '../lib/themes.ts'
import { readText, writeText } from '../lib/storage.ts'

const KEY = 'mini-quotable-theme'

export function useTheme() {
  const [theme, setTheme] = useState<ThemeId>(() =>
    resolveTheme(readText(KEY), window.matchMedia('(prefers-color-scheme: dark)').matches),
  )
  const isDark = THEMES.some((t) => t.id === theme && t.dark)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const choose = (next: ThemeId) => {
    setTheme(next)
    writeText(KEY, next)
  }

  return { theme, isDark, choose, toggle: () => choose(isDark ? 'marbre' : 'nuit') }
}
