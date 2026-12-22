import { useEffect, useRef, useState } from 'react'

export type Imprint = { src: string; alt: string; caption: string; kind: string }

// Ge'ez numerals one to nine, enough for the hero's records.
const GEEZ = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱']

/* The association's records set as type: each record is a numbered Ge'ez sort in a tray.
   Choosing a sort presses it and prints the record below. Moves on by itself until the visitor
   chooses one, never with reduced motion, and only while it is on screen. */
export function GeezImprint({ items, hold = 4200 }: { items: Imprint[]; hold?: number }) {
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState(false)
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLElement>(null)
  const reduce = useRef(typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const n = Math.min(items.length, GEEZ.length)

  useEffect(() => {
    const el = root.current
    if (!el || !('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (chosen || !seen || reduce.current || n < 2) return
    const t = window.setTimeout(() => setI(x => (x + 1) % n), hold)
    return () => window.clearTimeout(t)
  }, [i, chosen, seen, n, hold])

  const pick = (k: number) => { setChosen(true); setI(k) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const k = (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n
    pick(k)
    root.current?.querySelectorAll<HTMLButtonElement>('.gzsort')[k]?.focus()
  }
  const it = items[i]

  return <section ref={root} className="gzim" aria-label="Accomplishments of the association">
    <div className="gztray" role="tablist" aria-label="Records, numbered in Ge'ez" onKeyDown={onKey}>
      {items.slice(0, n).map((x, k) => <button key={x.src} type="button" role="tab" className="gzsort" aria-selected={k === i} tabIndex={k === i ? 0 : -1}
        aria-label={`${k + 1}. ${x.caption}`} onClick={() => pick(k)}>
        <em lang="am">{GEEZ[k]}</em><small>No. {k + 1}</small>
      </button>)}
    </div>
    <div className="gzprint" key={i} role="tabpanel" aria-live="polite">
      <span className="gzbig" lang="am" aria-hidden="true">{GEEZ[i]}</span>
      <div className="gztext">
        <small>Imprint <span lang="am">{GEEZ[i]}</span> · {it.kind}</small>
        <b>{it.caption}</b>
      </div>
      <img src={it.src} alt={it.alt} decoding="async" draggable={false} />
    </div>
  </section>
}
