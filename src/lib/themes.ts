/**
 * Colour bases. The same values are declared for the page in src/index.css
 * (a unit test keeps both in step); they are also used to draw the downloaded image.
 */
export const THEMES = [
  { id: 'givre', label: 'Frost blue', dark: false, bg: '#f2f6fc', surface: '#dfe8f5', ink: '#17233f', accent: '#2f4b8f' },
  { id: 'ardoise', label: 'Slate', dark: false, bg: '#eef0f3', surface: '#dde1e7', ink: '#1f2733', accent: '#47566e' },
  { id: 'sauge', label: 'Sage', dark: false, bg: '#f0f4f1', surface: '#dce6df', ink: '#1d2a23', accent: '#3f6453' },
  { id: 'sable', label: 'Sand', dark: false, bg: '#f5f3ef', surface: '#e7e2d9', ink: '#2b2620', accent: '#6b5b45' },
  { id: 'nuit', label: 'Navy night', dark: true, bg: '#121a2e', surface: '#1c2742', ink: '#e8edf8', accent: '#9db4e8' },
  { id: 'graphite', label: 'Graphite', dark: true, bg: '#1b1d21', surface: '#282b31', ink: '#eceef1', accent: '#b3bfd1' },
  { id: 'contraste', label: 'High contrast', dark: true, bg: '#000000', surface: '#1a1a1a', ink: '#ffffff', accent: '#ffe14d' },
] as const

export type Theme = (typeof THEMES)[number]
export type ThemeId = Theme['id']

export const themeById = (id: ThemeId): Theme => THEMES.find((theme) => theme.id === id) ?? THEMES[0]

/** Theme names saved by earlier versions of the app. */
const RENAMED: Record<string, ThemeId> = { marbre: 'givre', olivier: 'sauge', tyr: 'graphite' }
const FORMER_DARK = ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset', 'aqua']

// public/theme-init.js applies the same rules before the first paint: keep them in step.
export function resolveTheme(saved: string | null, prefersDark: boolean): ThemeId {
  if (THEMES.some((theme) => theme.id === saved)) return saved as ThemeId
  if (saved) return RENAMED[saved] ?? (FORMER_DARK.includes(saved) ? 'nuit' : 'givre')
  return prefersDark ? 'nuit' : 'givre'
}
