import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

type Opt = { value: string; label: string }

// A themed dropdown: rounded list, our scrollbar, works with mouse and keyboard.
export function UiSelect({ id, value, onChange, options, placeholder = 'Choose…' }: { id?: string; value: string; onChange: (v: string) => void; options: (Opt | string)[]; placeholder?: string }) {
  const opts: Opt[] = options.map(o => typeof o === 'string' ? { value: o, label: o } : o)
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(-1)
  const ref = useRef<HTMLDivElement>(null)
  const cur = opts.find(o => o.value === value)

  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])

  const pick = (v: string) => { onChange(v); setOpen(false) }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) { setOpen(true); setHi(Math.max(0, opts.findIndex(o => o.value === value))); return }
      setHi(h => (h + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length)
    }
    if ((e.key === 'Enter' || e.key === ' ') && open && hi >= 0) { e.preventDefault(); pick(opts[hi].value) }
  }

  return <div className={'uiselect' + (open ? ' open' : '')} ref={ref}>
    <button type="button" id={id} className={'uiselectbtn' + (cur ? '' : ' empty')} aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setHi(opts.findIndex(o => o.value === value)) }} onKeyDown={key}>
      <span>{cur ? cur.label : placeholder}</span><ChevronDown size={16} />
    </button>
    {open && <ul className="uiselectlist" role="listbox">
      {opts.map((o, i) => <li key={o.value} role="option" aria-selected={o.value === value} className={(i === hi ? 'hi ' : '') + (o.value === value ? 'sel' : '')} onMouseDown={e => { e.preventDefault(); pick(o.value) }} onMouseEnter={() => setHi(i)}>
        <span>{o.label}</span>{o.value === value && <Check size={15} />}
      </li>)}
    </ul>}
  </div>
}
