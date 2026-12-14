// Applies the saved theme before the first paint (same rules as src/lib/themes.ts).
;(function () {
  var themes = ['marbre', 'olivier', 'nuit', 'tyr', 'contraste']
  var dark = ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset', 'aqua']
  var saved = null
  try {
    saved = localStorage.getItem('mini-quotable-theme')
  } catch {
    /* storage blocked: follow the system preference */
  }
  var theme
  if (themes.indexOf(saved) !== -1) theme = saved
  else if (saved) theme = dark.indexOf(saved) !== -1 ? 'nuit' : 'marbre'
  else theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'nuit' : 'marbre'
  document.documentElement.setAttribute('data-theme', theme)
})()
