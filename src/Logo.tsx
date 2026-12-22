import { useId } from 'react'

/* EEA's emblem redrawn as vector so it stays sharp on any background: the double ring,
   the Amharic name over the top, the English name under the bottom, and the EEA monogram
   (an outlined E, a solid E and a tall A with its long crossbar). Lines take the theme
   colour through currentColor; the solid E uses --emark-solid.
   For official print use, EEA's own vector master should replace this drawing. */
const R_TOP = 37.4, R_BOT = 43.8
const xy = (r: number, deg: number) => { const a = deg * Math.PI / 180; return [+(50 + r * Math.cos(a)).toFixed(2), +(50 + r * Math.sin(a)).toFixed(2)] }
const pt = (r: number, deg: number) => xy(r, deg).join(' ')
// top arc runs clockwise over the top (left to right), bottom arc runs anticlockwise under the bottom (left to right)
const TOP = `M ${pt(R_TOP, 184)} A ${R_TOP} ${R_TOP} 0 0 1 ${pt(R_TOP, 356)}`
const BOT = `M ${pt(R_BOT, 172)} A ${R_BOT} ${R_BOT} 0 0 0 ${pt(R_BOT, 8)}`
// outlined E: a hollow letter traced as one closed shape
const E_OUT = 'M0 0 H15 V4.6 H5.2 V11 H13 V15.4 H5.2 V21.6 H15.4 V26.2 H0 Z'
const DOT_L = xy(41.5, 180), DOT_R = xy(41.5, 0)

export function EmblemMark({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return <svg className={'emark ' + className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <defs><path id={id + 't'} d={TOP} /><path id={id + 'b'} d={BOT} /></defs>
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="47.6" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="35.4" strokeWidth="1.3" />
    </g>
    <g fill="currentColor" className="emarktext">
      <text fontSize="8.2" fontWeight="600" style={{ fontFamily: '"Noto Sans Ethiopic", sans-serif' }}><textPath href={'#' + id + 't'} startOffset="50%" textAnchor="middle">የኢትዮጵያ ኢኮኖሚክስ አሶሴሽን</textPath></text>
      <text fontSize="6.2" fontWeight="600" letterSpacing=".1" style={{ fontFamily: '"Inter Variable", Inter, sans-serif' }}><textPath href={'#' + id + 'b'} startOffset="50%" textAnchor="middle">ETHIOPIAN ECONOMICS ASSOCIATION</textPath></text>
      <circle cx={DOT_L[0]} cy={DOT_L[1]} r="1.1" />
      <circle cx={DOT_R[0]} cy={DOT_R[1]} r="1.1" />
    </g>
    {/* the monogram, the two E's leaning forward */}
    <g transform="translate(11 0) skewX(-13)">
      <path d={E_OUT} transform="translate(26 31) scale(1.34)" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="miter" />
      <path d={E_OUT} transform="translate(52 42.5) scale(.57)" className="emarksolid" />
    </g>
    {/* the A rises upright like a peak, its left leg doubled; the crossbar runs through it */}
    <g fill="none" stroke="currentColor" strokeLinecap="butt">
      <path d="M60 75 L67.5 18 L75.5 75" strokeWidth="1.9" />
      <path d="M63.2 75 L67.6 38" strokeWidth="1.3" />
      <path d="M51 55 H84.6" strokeWidth="2" />
    </g>
  </svg>
}

// Emblem plus the association's names set as live text (Amharic and English).
export function Logo({ alt = 'Ethiopian Economics Association' }: { alt?: string }) {
  return <span className="lockup" role="img" aria-label={alt}>
    <EmblemMark />
    <span className="lockupname"><b lang="am">የኢትዮጵያ ኢኮኖሚክስ አሶሴሽን</b><small>Ethiopian Economics Association</small></span>
  </span>
}
