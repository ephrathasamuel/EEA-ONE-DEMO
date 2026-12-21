import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

export type Frame = { src: string; alt: string; caption: string; kind?: 'photo' | 'cover' }

// Framed pieces: one is spotlit, then it settles on the shelf and the shelf slides to the next.
export function FrameShelf({ frames, hold = 3600 }: { frames: Frame[]; hold?: number }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useRef(typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const n = frames.length
  useEffect(() => {
    if (paused || reduce.current || n < 2) return
    const t = window.setTimeout(() => setI(x => (x + 1) % n), hold)
    return () => window.clearTimeout(t)
  }, [i, paused, n, hold])
  if (!n) return null
  const go = (d: number) => setI(x => (x + d + n) % n)
  const f = frames[i]
  return <div className="fshelf" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-roledescription="carousel" aria-label="From the association">
    <div className="fstage" aria-live="polite">
      <figure key={i} className={'fspot' + (reduce.current ? ' still' : '')} style={{ ['--hold' as string]: hold + 'ms' }}>
        <div className={'fframe big ' + (f.kind || 'photo')}><div className="fmat"><img src={f.src} alt={f.alt} /></div></div>
        <figcaption className="fplaque">{f.caption}</figcaption>
      </figure>
    </div>
    <div className="frail">
      <div className="ftrack" style={{ transform: `translateX(calc(-1 * (${i} + .5) * var(--slot)))` }}>
        {frames.map((x, k) => <button type="button" key={k} className={'fslot' + (k === i ? ' on' : '')} aria-label={'Show ' + x.caption} aria-current={k === i} onClick={() => setI(k)}>
          <span className={'fframe ' + (x.kind || 'photo')}><span className="fmat"><img src={x.src} alt="" loading="lazy" /></span></span>
        </button>)}
      </div>
      <div className="fledge" />
    </div>
    <div className="fcontrols">
      <button type="button" aria-label="Previous" onClick={() => go(-1)}><ChevronLeft size={18} /></button>
      <span>{i + 1} / {n}</span>
      <button type="button" aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(p => !p)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
      <button type="button" aria-label="Next" onClick={() => go(1)}><ChevronRight size={18} /></button>
    </div>
  </div>
}
