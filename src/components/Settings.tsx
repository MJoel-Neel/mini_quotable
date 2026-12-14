import { Pause, Play, X } from 'lucide-react'
import type { CatalogKind } from '../api/catalog.ts'
import { useQuote } from '../hooks/useQuote.ts'
import { INTERVALS } from '../lib/intervals.ts'

interface Props {
  seconds: number
  paused: boolean
  remaining: number
  progress: number
  onSeconds: (seconds: number) => void
  onTogglePause: () => void
  onPick: (kind: CatalogKind) => void
}

export function Settings({ seconds, paused, remaining, progress, onSeconds, onTogglePause, onPick }: Props) {
  const { filter, setFilter } = useQuote()

  return (
    <div className="settings">
      {/* Decorative: the same information is given in words below. */}
      <div className="timer-line" aria-hidden>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div className="settings-row">
        <div className="setting">
          <label htmlFor="interval">New quote every</label>
          <select id="interval" className="field" value={seconds} onChange={(e) => onSeconds(Number(e.target.value))}>
            {INTERVALS.map((i) => (
              <option key={i.seconds} value={i.seconds}>
                {i.label}
              </option>
            ))}
          </select>
          {seconds > 0 && (
            <>
              <button type="button" className="icon-button" onClick={onTogglePause} aria-label={paused ? 'Resume' : 'Pause'}>
                {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
              </button>
              <span className="remaining">{paused ? 'Paused' : `${remaining} s`}</span>
            </>
          )}
        </div>

        <div className="setting">
          <span>Filter</span>
          {filter.type === 'random' ? (
            <>
              <button type="button" className="chip" onClick={() => onPick('tag')}>
                By tag
              </button>
              <button type="button" className="chip" onClick={() => onPick('author')}>
                By author
              </button>
            </>
          ) : (
            <button type="button" className="chip chip-active" onClick={() => setFilter({ type: 'random' })}>
              {filter.type === 'tag' ? `#${filter.value}` : filter.value}
              <X aria-hidden />
              <span className="sr-only">Remove filter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
