/* A simplified one colour EEA emblem drawn as vector, for small sizes and dark screens.
   It keeps the double ring and the EEA monogram and leaves out the ring lettering, which
   cannot be read at 40 px. Colour comes from CSS (currentColor), one tone per theme.
   For official print use, EEA's own vector master should replace this drawing. */
export function EmblemMark({ className = '' }: { className?: string }) {
  return <svg className={'emark ' + className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter">
      <circle cx="50" cy="50" r="46.5" strokeWidth="2.6" />
      <circle cx="50" cy="50" r="40.5" strokeWidth="1.3" />
      <g transform="translate(10.6 0) skewX(-12)">
        {/* first E */}
        <path d="M37 32 H24 V68 H37 M24 50 H34" strokeWidth="3.6" />
        {/* second E */}
        <path d="M51 40 H41 V63 H51 M41 51.5 H48" strokeWidth="3.1" />
      </g>
      {/* A, upright like a peak, with a second inner stroke on its left leg */}
      <path d="M61 74 L67 18 L80 74" strokeWidth="3.4" />
      <path d="M65.5 74 L68.6 44" strokeWidth="1.6" />
      {/* the long crossbar that runs through the A */}
      <path d="M44 56.5 H87" strokeWidth="2.2" />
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
