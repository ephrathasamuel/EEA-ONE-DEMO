import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export type Frame = { src: string; alt: string; caption: string; kind?: 'photo' | 'cover' }

const STYLES = ['gold', 'ebony', 'walnut'] as const

// An ornate frame: carved moulding, bead row, corner rosettes, linen mat, glass sheen.
function Ornate({ f, k, big, lazy }: { f: Frame; k: number; big?: boolean; lazy?: boolean }) {
  return <span className={'fframe ' + STYLES[k % STYLES.length] + ' ' + (f.kind || 'photo') + (big ? ' big' : '')}>
    <i className="fc tl" /><i className="fc tr" /><i className="fc bl" /><i className="fc br" />
    <span className="fmat"><img src={f.src} alt={big ? f.alt : ''} loading={lazy ? 'lazy' : undefined} draggable={false} />{big && <i className="fgleam" aria-hidden="true" />}</span>
    {big && <Seal />}
  </span>
}

// The association's seal, pressed onto the spotlit piece each time it changes.
function Seal() {
  return <span className="fseal" aria-hidden="true"><i className="fsealring" />
    <svg viewBox="0 0 100 100"><defs><path id="fsealpath" d="M50 50 m-34 0 a34 34 0 1 1 68 0 a34 34 0 1 1 -68 0" /></defs>
      <circle cx="50" cy="50" r="47" className="s1" /><circle cx="50" cy="50" r="41" className="s2" /><circle cx="50" cy="50" r="25" className="s2" />
      <text className="s3"><textPath href="#fsealpath" startOffset="0">ETHIOPIAN ECONOMICS ASSOCIATION · ETHIOPIAN ECONOMICS ·</textPath></text>
      <text x="50" y="49" textAnchor="middle" className="s4">EEA</text><text x="50" y="61" textAnchor="middle" className="s5">1991</text></svg>
  </span>
}

// Framed pieces: one is spotlit, then it settles on the shelf and the shelf slides to the next.
// The shelf also scrolls by hand (swipe, wheel or drag), and each frame has its title under it.
export function FrameShelf({ frames, hold = 3600, variant = 'wall', label = 'From the association' }: { frames: Frame[]; hold?: number; variant?: 'wall' | 'hero'; label?: string }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [userHold, setUserHold] = useState(false)
  const reduce = useRef(typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const rail = useRef<HTMLDivElement>(null)
  const cur = useRef(0)
  const first = useRef(true)
  const settle = useRef<number | undefined>(undefined)
  const resume = useRef<number | undefined>(undefined)
  const swipe = useRef<number | null>(null)
  const n = frames.length

  useEffect(() => {
    if (paused || userHold || reduce.current || n < 2) return
    const t = window.setTimeout(() => setI(x => (x + 1) % n), hold)
    return () => window.clearTimeout(t)
  }, [i, paused, userHold, n, hold])

  // keep the shelf centred on the spotlit frame, without moving the page
  useEffect(() => {
    const r = rail.current
    const slot = r?.querySelectorAll<HTMLElement>('.fslot')[i]
    if (!r || !slot) return
    const left = slot.offsetLeft + slot.offsetWidth / 2 - r.clientWidth / 2
    cur.current = i
    try { r.scrollTo({ left, behavior: first.current || reduce.current ? 'auto' : 'smooth' }) } catch { r.scrollLeft = left }
    first.current = false
  }, [i])

  useEffect(() => () => { window.clearTimeout(settle.current); window.clearTimeout(resume.current) }, [])

  if (!n) return null
  const go = (d: number) => setI(x => (x + d + n) % n)
  const hand = () => {
    setUserHold(true)
    window.clearTimeout(resume.current)
    resume.current = window.setTimeout(() => setUserHold(false), 6000)
  }
  // when the shelf stops, the frame nearest the middle becomes the spotlit one
  const onScroll = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const r = rail.current
      if (!r) return
      const mid = r.scrollLeft + r.clientWidth / 2
      let best = 0, d = Infinity
      r.querySelectorAll<HTMLElement>('.fslot').forEach((s, k) => { const x = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (x < d) { d = x; best = k } })
      if (best !== cur.current) { hand(); setI(best) }
    }, 160)
  }
  const f = frames[i]
  return <div className={'fshelf ' + variant} aria-roledescription="carousel" aria-label={label}>
    <div className="fstage" aria-live="polite"
      onPointerDown={e => { swipe.current = e.clientX }}
      onPointerUp={e => { if (swipe.current === null) return; const dx = e.clientX - swipe.current; swipe.current = null; if (Math.abs(dx) > 40) { hand(); go(dx < 0 ? 1 : -1) } }}
      onPointerCancel={() => { swipe.current = null }}>
      <span className="flamp" aria-hidden="true" />
      <figure key={i} className={'fspot' + (reduce.current ? ' still' : '')} style={{ ['--hold' as string]: hold + 'ms' }}>
        <Ornate f={f} k={i} big />
        <figcaption className="fplaque">{f.caption}</figcaption>
      </figure>
    </div>
    <div className="frail">
      <div className="fscroll" ref={rail} onScroll={onScroll} onWheel={hand} onTouchStart={hand} onPointerDown={hand}>
        <span className="fpad" aria-hidden="true" />
        {frames.map((x, k) => <button type="button" key={k} className={'fslot' + (k === i ? ' on' : '')} aria-label={'Show ' + x.caption} aria-current={k === i} onClick={() => { hand(); setI(k) }}>
          <span className="fhang"><Ornate f={x} k={k} lazy /></span>
          <span className="fslotcap">{x.caption}</span>
        </button>)}
        <span className="fpad" aria-hidden="true" />
      </div>
      <div className="fledge" aria-hidden="true"><i /><i /></div>
    </div>
    <div className="fcontrols">
      <button type="button" aria-label="Previous" onClick={() => { hand(); go(-1) }}><ChevronLeft size={18} /></button>
      <span className="fdots" aria-hidden="true">{frames.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
      <span className="fcount">{i + 1} / {n}</span>
      <button type="button" aria-label="Next" onClick={() => { hand(); go(1) }}><ChevronRight size={18} /></button>
    </div>
  </div>
}
