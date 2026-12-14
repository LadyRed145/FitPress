export default function ProgressRing({
  value
}) {
  const percent = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  return <div className="fp-ring" role="img" aria-label={`Progreso: ${percent}%`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="fp-ring-track" cx="50" cy="50" r="40" />
        <circle
          className="fp-ring-value"
          cx="50"
          cy="50"
          r="40"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
          opacity={percent === 0 ? 0 : 1}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <strong>{percent}%</strong>
    </div>;
}
