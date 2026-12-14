import { useEffect, useId, useRef, type PropsWithChildren } from 'react'
import { X } from 'lucide-react'

interface Props extends PropsWithChildren {
  title: string
  onClose: () => void
}

/** Side panel built on <dialog>: focus trap and Escape come from the browser. */
export function Sheet({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" onClick={() => ref.current?.close()} aria-label="Close">
            <X aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
