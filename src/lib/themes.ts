export const THEMES = [
  { id: 'marbre', label: 'Marble', dark: false },
  { id: 'olivier', label: 'Olive grove', dark: false },
  { id: 'nuit', label: 'Night', dark: true },
  { id: 'tyr', label: 'Tyrian purple', dark: true },
  { id: 'contraste', label: 'High contrast', dark: true },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

/** Theme names saved by the previous version of the app. */
const FORMER_DARK = ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset', 'aqua']

// public/theme-init.js applies the same rules before the first paint: keep them in step.
export function resolveTheme(saved: string | null, prefersDark: boolean): ThemeId {
  if (THEMES.some((theme) => theme.id === saved)) return saved as ThemeId
  if (saved) return FORMER_DARK.includes(saved) ? 'nuit' : 'marbre'
  return prefersDark ? 'nuit' : 'marbre'
}
