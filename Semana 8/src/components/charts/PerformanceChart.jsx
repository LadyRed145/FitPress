import { useId } from 'react';
import { shortDay } from '../../../shared/dates.js';
export default function PerformanceChart({
  counts
}) {
  const id = useId();
  const maximum = Math.max(1, ...counts.map(item => item.count));
  const points = counts.map((item, i) => [30 + i * 540 / Math.max(1, counts.length - 1), 150 - item.count * 125 / maximum]);
  const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const labels = [...new Set([0, Math.floor((counts.length - 1) / 2), counts.length - 1])];
  return <div className="fp-chart">
      <svg
        viewBox="0 0 600 185"
        role="img"
        aria-label={`Sesiones completadas por día: ${counts.reduce((sum, item) => sum + item.count, 0)} en total`}
      >
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#c7ff3a" stopOpacity=".3" />
            <stop offset="1" stopColor="#36e6ce" stopOpacity="0" />
          </linearGradient></defs>
        {[0, .5, 1].map(fraction => <g key={fraction}>
          <line
            x1="30"
            x2="570"
            y1={150 - fraction * 125}
            y2={150 - fraction * 125}
            stroke="#315650"
            strokeDasharray="4 5"
          />
          <text x="22" y={154 - fraction * 125} textAnchor="end">{Number((maximum * fraction).toFixed(1))}</text>
        </g>)}
        <path d={`${path} L570,150 L30,150 Z`} fill={`url(#${id})`} />
        <path
          d={path}
          className="fp-chart-line"
          fill="none"
          stroke="#c7ff3a"
          strokeWidth="3"
          strokeLinejoin="round"
          pathLength="1"
        />
        {points.filter((_, i) => counts[i].count > 0).map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#c7ff3a" />)}
        {labels.map(i => <text
          key={i}
          x={points[i][0]}
          y="174"
          textAnchor={i === 0 ? 'start' : i === counts.length - 1 ? 'end' : 'middle'}
        >{shortDay(counts[i].date)}</text>)}
      </svg>
      <details className="fp-chart-data">
        <summary>Ver datos del gráfico</summary>
        <table>
          <caption>Sesiones completadas por fecha</caption>
          <thead><tr>
              <th scope="col">Fecha</th>
              <th scope="col">Sesiones</th>
            </tr></thead>
          <tbody>{counts.map(item => <tr key={item.date}>
              <th scope="row">{shortDay(item.date)}</th>
              <td>{item.count}</td>
            </tr>)}</tbody>
        </table>
      </details>
      {!counts.some(item => item.count) && <p className="fp-chart-empty">Completa tu primera sesión para comenzar a ver tu evolución.</p>}
    </div>;
}
