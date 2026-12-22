import { useState } from 'react'

/* The signature piece under the hero buttons. It draws once, then rests. */

// 1. Ledger line to highland ridge: a ledger rule draws in, then rises into the highlands.
const RIDGE = 'M8 196 L70 196 C96 196 104 170 126 150 C146 132 160 142 176 120 C192 98 204 70 228 62 C250 55 262 84 282 92 C300 99 312 78 334 70 C356 62 372 40 396 36 C420 33 432 66 452 86 C470 104 490 118 512 150 C526 170 538 196 552 196'
const ECHO = (dy: number) => RIDGE.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x, y) => `${x} ${Math.min(196, +y + dy)}`)
const RPTS = [
  { x: 126, y: 150, label: '1991', sub: 'EEA founded' },
  { x: 228, y: 62, label: '5,593', sub: 'members today' },
  { x: 396, y: 36, label: '186', sub: 'conference papers this year' },
]
export function HighlandRidge() {
  const [on, setOn] = useState(-1)
  return <figure className="sig sigridge" aria-label="Three decades of EEA drawn as a highland ridge: founded 1991, 5,593 members, 186 conference papers this year">
    <svg viewBox="0 0 560 220" role="img" aria-hidden="true">
      <defs><linearGradient id="ridgefill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#36b8ea" stopOpacity=".22" /><stop offset="1" stopColor="#36b8ea" stopOpacity="0" /></linearGradient></defs>
      <path className="rledger" d="M8 196 H552" pathLength={1} />
      {Array.from({ length: 23 }, (_, i) => <path key={i} className="rtick" d={`M${8 + i * 24.7} 196 v${i % 5 ? 4 : 8}`} style={{ animationDelay: `${0.05 + i * 0.02}s` }} />)}
      <path className="recho e2" d={ECHO(34)} pathLength={1} />
      <path className="recho e1" d={ECHO(17)} pathLength={1} />
      <path className="rfill" d={RIDGE + ' Z'} />
      <path className="rline" d={RIDGE} pathLength={1} />
      {RPTS.map((p, i) => <g key={p.label} className={'rpt' + (on === i ? ' on' : '')} style={{ animationDelay: `${1.7 + i * 0.25}s` }} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)}>
        <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.y - 26} />
        <circle cx={p.x} cy={p.y} r="4.5" />
        <circle className="halo" cx={p.x} cy={p.y} r="12" />
        <text x={p.x} y={p.y - 44} textAnchor="middle" className="big">{p.label}</text>
        <text x={p.x} y={p.y - 30} textAnchor="middle" className="small">{p.sub}</text>
      </g>)}
    </svg>
    <figcaption>Three decades of economic research, drawn as the highlands it studies. <span>Demo figures</span></figcaption>
  </figure>
}
