import { THEMES, type ThemeId } from '../lib/themes.ts'

interface Props {
  legend: string
  value: ThemeId
  onChange: (id: ThemeId) => void
}

/** Colour bases as native radio buttons: arrows move between them, the name is always written. */
export function Swatches({ legend, value, onChange }: Props) {
  return (
    <fieldset className="swatches">
      <legend>{legend}</legend>
      {THEMES.map((theme) => (
        <label key={theme.id}>
          <input type="radio" name={legend} checked={theme.id === value} onChange={() => onChange(theme.id)} />
          <span className="swatch" aria-hidden style={{ background: theme.bg }}>
            <i style={{ background: theme.accent }} />
          </span>
          {theme.label}
        </label>
      ))}
    </fieldset>
  )
}
