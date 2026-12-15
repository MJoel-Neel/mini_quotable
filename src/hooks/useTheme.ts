import { useEffect, useState } from 'react'
import { resolveTheme, themeById, type ThemeId } from '../lib/themes.ts'
import { readText, writeText } from '../lib/storage.ts'

const KEY = 'mini-quotable-theme'

export function useTheme() {
  const [theme, setTheme] = useState<ThemeId>(() =>
    resolveTheme(readText(KEY), window.matchMedia('(prefers-color-scheme: dark)').matches),
  )
  const isDark = themeById(theme).dark

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeById(theme).bg)
  }, [theme])

  const choose = (next: ThemeId) => {
    setTheme(next)
    writeText(KEY, next)
  }

  return { theme, isDark, choose, toggle: () => choose(isDark ? 'givre' : 'nuit') }
}
