interface ScoreRingProps {
  score: number;
  size?: number;
  /** Accessible description; defaults to "Score: N out of 100". */
  label?: string;
}

function toneFor(score: number): string {
  if (score >= 85) return "sage";
  if (score >= 68) return "blue";
  if (score >= 45) return "gold";
  return "red";
}

/** Circular mark in the margin, like a teacher's score stamp. */
export function ScoreRing({ score, size = 148, label }: ScoreRingProps) {
  const stroke = Math.max(7, Math.round(size * 0.065));
  const r = (size - stroke * 2) / 2 - 4;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const dash = (clamped / 100) * c;
  const tone = toneFor(clamped);
  return (
    <div
      className={`score-ring tone-${tone}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `Score: ${clamped} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="ring-fill"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-text">
        <span className="ring-score">{clamped}</span>
        <span className="ring-out">/ 100</span>
      </div>
    </div>
  );
}
