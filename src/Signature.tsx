import { useState } from 'react'

/* Two candidate signature pieces for the space under the hero buttons. Both draw once, then rest. */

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

// 2. Citations growing like roots from a paper.
const PAPER = { x: 210, y: 6, w: 140, h: 40 }
const ROOTS: { to: [number, number]; via: [number, number, number, number]; label: string; kids: [number, number][] }[] = [
  { to: [60, 150], via: [250, 90, 90, 80], label: 'Prices', kids: [[30, 190], [92, 196]] },
  { to: [175, 176], via: [262, 100, 170, 120], label: 'Jobs', kids: [[150, 210], [205, 212]] },
  { to: [300, 190], via: [282, 100, 300, 140], label: 'Debt', kids: [[280, 214], [326, 214]] },
  { to: [420, 168], via: [300, 92, 410, 110], label: 'Productivity', kids: [[396, 206], [450, 204]] },
  { to: [520, 120], via: [316, 80, 500, 70], label: 'Food security', kids: [[540, 160], [496, 166]] },
]
export function CitationRoots() {
  const [on, setOn] = useState(-1)
  const sx = PAPER.x + PAPER.w / 2, sy = PAPER.y + PAPER.h
  return <figure className="sig sigroots" aria-label="An EEA paper whose citations grow like roots into prices, jobs, debt, productivity and food security">
    <svg viewBox="0 0 560 220" role="img" aria-hidden="true">
      {ROOTS.map((r, i) => {
        const d = `M${sx} ${sy} C${r.via[0]} ${r.via[1]} ${r.via[2]} ${r.via[3]} ${r.to[0]} ${r.to[1]}`
        return <g key={r.label} className={'root' + (on === i ? ' on' : '') + (on >= 0 && on !== i ? ' dim' : '')} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)}>
          <path className="rmain" d={d} pathLength={1} style={{ animationDelay: `${0.5 + i * 0.18}s` }} />
          {r.kids.map(([kx, ky], k) => <path key={k} className="rkid" d={`M${r.to[0]} ${r.to[1]} Q${(r.to[0] + kx) / 2 + (k ? 8 : -8)} ${(r.to[1] + ky) / 2} ${kx} ${ky}`} pathLength={1} style={{ animationDelay: `${1.5 + i * 0.18 + k * 0.1}s` }} />)}
          <circle className="rnode" cx={r.to[0]} cy={r.to[1]} r="5" style={{ animationDelay: `${1.3 + i * 0.18}s` }} />
          <path className="rhit" d={d} />
          <text className="rlabel" x={r.to[0] + (r.to[0] > 480 ? -10 : 10)} y={r.to[1] - 8} textAnchor={r.to[0] > 480 ? 'end' : 'start'} style={{ animationDelay: `${1.4 + i * 0.18}s` }}>{r.label}</text>
        </g>
      })}
      <g className="rpaper">
        <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" />
        <path d={`M${PAPER.x + 12} ${PAPER.y + 14} h80 M${PAPER.x + 12} ${PAPER.y + 22} h110 M${PAPER.x + 12} ${PAPER.y + 30} h64`} />
        <text x={PAPER.x + PAPER.w - 10} y={PAPER.y + 15} textAnchor="end">EEA</text>
      </g>
    </svg>
    <figcaption>Every EEA paper roots into the questions it answers: State of the Ethiopian Economy 2026/27. <span>Demo links</span></figcaption>
  </figure>
}
