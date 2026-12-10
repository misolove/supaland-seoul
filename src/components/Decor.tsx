const DECOR: { e: string; x: number; y: number; s?: number }[] = [
  // top-left
  { e: '🌳', x: 60, y: 50, s: 52 },
  { e: '🌲', x: 230, y: 130, s: 48 },
  { e: '🌷', x: 420, y: 70 },
  { e: '🏮', x: 690, y: 40 },
  { e: '🪑', x: 600, y: 250 },
  { e: '🎈', x: 150, y: 330 },
  { e: '🌷', x: 350, y: 440 },
  { e: '🏮', x: 690, y: 450 },
  // top-right
  { e: '🏮', x: 870, y: 40 },
  { e: '🌲', x: 1010, y: 110, s: 48 },
  { e: '🍦', x: 1220, y: 60 },
  { e: '🌳', x: 1490, y: 80, s: 52 },
  { e: '🎈', x: 1380, y: 260 },
  { e: '🪑', x: 960, y: 330 },
  { e: '🌷', x: 1180, y: 430 },
  { e: '🏮', x: 870, y: 450 },
  // bottom-left
  { e: '🏮', x: 690, y: 630 },
  { e: '🌷', x: 90, y: 650 },
  { e: '🍦', x: 480, y: 680 },
  { e: '🌳', x: 260, y: 780, s: 52 },
  { e: '🪑', x: 580, y: 850 },
  { e: '🌲', x: 50, y: 960, s: 48 },
  { e: '🎈', x: 400, y: 990 },
  // bottom-right
  { e: '🏮', x: 870, y: 630 },
  { e: '🌷', x: 1060, y: 670 },
  { e: '🌲', x: 1470, y: 650, s: 48 },
  { e: '🎈', x: 1260, y: 780 },
  { e: '🪑', x: 1000, y: 860 },
  { e: '🍦', x: 1130, y: 990 },
  { e: '🌳', x: 1480, y: 970, s: 52 },
]

export function Decor() {
  return (
    <>
      {DECOR.map((d, i) => (
        <span
          key={i}
          aria-hidden
          className={'decor d-' + ({ '🌳': 'tree', '🌲': 'tree', '🌷': 'flower', '🏮': 'lantern', '🎈': 'balloon', '🍦': 'flower', '🪑': 'still' } as Record<string, string>)[d.e]}
          style={{
            animationDelay: `${(i * 0.37) % 3}s`,
            position: 'absolute',
            left: d.x,
            top: d.y,
            fontSize: d.s ?? 36,
            lineHeight: 1,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 0,
            filter: 'drop-shadow(0 3px 2px rgba(0, 0, 0, 0.18))',
          }}
        >
          {d.e}
        </span>
      ))}
    </>
  )
}
