// Quiet moving charts behind the app. Decorative only, hidden from screen readers.
export function BackdropMotion() {
  const bars = [38, 62, 48, 80, 56, 92, 70, 104, 84, 118, 96, 128]
  return (
    <div className="backdrop" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g className="bd-bars">
          {bars.map((h, i) => (
            <rect key={i} x={1040 + i * 44} y={900 - h * 2.2} width="22" height={h * 2.2} rx="4" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
        </g>
        <path className="bd-line l1" d="M-20 700 C 160 640 260 690 420 610 S 700 520 860 560 S 1140 430 1320 470 S 1560 360 1640 330" />
        <path className="bd-line l2" d="M-20 780 C 200 760 300 720 470 735 S 760 650 930 680 S 1210 590 1390 610 S 1580 540 1640 520" />
        <path className="bd-line l3" d="M-20 520 C 140 560 280 470 440 500 S 720 420 900 450 S 1160 330 1350 360 S 1560 260 1640 240" />
        {[[220, 640], [610, 560], [980, 520], [1300, 455], [1500, 380]].map(([x, y], i) => (
          <circle key={i} className="bd-dot" cx={x} cy={y} r="4" style={{ animationDelay: `${i * 1.1}s` }} />
        ))}
      </svg>
    </div>
  )
}
