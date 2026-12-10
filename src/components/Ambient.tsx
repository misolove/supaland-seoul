/** Purely decorative motion: a park train, birds, rising balloons and a spinning plaza. */
export function Ambient() {
  return (
    <div className="ambient" aria-hidden>
      <div className="train">🚂🚃🚃🚃</div>
      <div className="train train-v">🚋</div>
      <div className="bird b1">🕊️</div>
      <div className="bird b2">🦋</div>
      <div className="bird b3">🕊️</div>
      {[180, 520, 980, 1340].map((x, i) => (
        <div key={x} className="rise" style={{ left: x, animationDelay: `${i * 2.3}s` }}>
          🎈
        </div>
      ))}
      <div className="sparkle s1">✨</div>
      <div className="sparkle s2">✨</div>
      <div className="sparkle s3">✨</div>
      <div className="sparkle s4">✨</div>
    </div>
  )
}
