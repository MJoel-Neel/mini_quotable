// Applies the saved theme before the first paint (same rules as src/lib/themes.ts).
;(function () {
  var themes = ['givre', 'ardoise', 'sauge', 'sable', 'nuit', 'graphite', 'contraste']
  var renamed = { marbre: 'givre', olivier: 'sauge', tyr: 'graphite' }
  var dark = ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset', 'aqua']
  var saved = null
  try {
    saved = localStorage.getItem('mini-quotable-theme')
  } catch {
    /* storage blocked: follow the system preference */
  }
  var theme
  if (themes.indexOf(saved) !== -1) theme = saved
  else if (saved) theme = renamed[saved] || (dark.indexOf(saved) !== -1 ? 'nuit' : 'givre')
  else theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'nuit' : 'givre'
  document.documentElement.setAttribute('data-theme', theme)
})()
