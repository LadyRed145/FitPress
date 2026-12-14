import { useId } from 'react';

// Las cintas son continuas; solo los destellos recorren su trayectoria.
const paths = ['M-220 465 C70 565 195 160 440 240 S700 470 925 230 S1120 35 1420 95', 'M-220 495 C75 590 215 190 460 270 S715 490 940 255 S1130 60 1420 120', 'M-220 430 C55 525 180 125 425 210 S685 435 910 205 S1110 5 1420 70'];
export default function KineticWaves({
  className = ''
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return <div className={`kinetic-waves ${className}`} aria-hidden="true">
    <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
        <linearGradient id={`${id}-energy`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop stopColor="#36e6ce" stopOpacity=".08" />
            <stop offset=".32" stopColor="#36e6ce" />
            <stop offset=".65" stopColor="#63f5d2" />
            <stop offset=".88" stopColor="#c7ff3a" />
            <stop offset="1" stopColor="#c7ff3a" stopOpacity=".08" />
          </linearGradient>
      </defs>
        {paths.map((path, index) => <g
          key={path}
          className={`wave-ribbon wave-ribbon--${index}`}
          fill="none"
          stroke={`url(#${id}-energy)`}
          strokeLinecap="round"
        >
          <path d={path} strokeWidth="52" opacity=".035" />
          <path d={path} strokeWidth="28" opacity=".065" />
          <path d={path} strokeWidth="12" opacity=".14" />
          <path d={path} strokeWidth={index === 0 ? 3.5 : 1.7} opacity={index === 0 ? '.95' : '.58'} />
          <path className="wave-glint" d={path} pathLength="100" strokeWidth={index === 0 ? 5 : 2.6} opacity=".8" />
        </g>)}
      </svg>
  </div>;
}
