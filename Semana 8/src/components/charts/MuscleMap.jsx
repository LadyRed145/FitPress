// Esquema orientativo, no ilustración anatómica clínica.
export default function MuscleMap({
  muscles
}) {
  const has = (...names) => names.some(name => muscles.includes(name));
  const color = (...names) => has(...names) ? 'var(--fp-volt)' : '#34524f';
  const figure = back => <g stroke="#10282b" strokeWidth="1.7" strokeLinejoin="round">
      <ellipse cx="50" cy="17" rx="13" ry="15" fill="#34524f" />
      <path d="M43 31H57L61 39H39Z" fill="#34524f" />
      <path d="M38 38Q22 35 17 51L28 62L40 52Z M62 38Q78 35 83 51L72 62L60 52Z" fill={color('Hombros')} />
      <path d="M18 53L10 88L17 111L27 108L23 85L31 61Z M82 53L90 88L83 111L73 108L77 85L69 61Z" fill={color('Brazos')} />
      <path d="M39 39L30 50L34 67L49 65V39Z M61 39L70 50L66 67L51 65V39Z" fill={back ? color('Espalda') : color('Pecho')} />
      <path d="M34 68L38 91L49 96V68Z M66 68L62 91L51 96V68Z" fill={back ? color('Espalda', 'Core') : color('Core')} />
      <path d="M38 92L29 107L48 116L50 100L52 116L71 107L62 92Z" fill={back ? color('Glúteos', 'Cadera', 'Caderas') : color('Cadera', 'Caderas', 'Piernas')} />
      <path d="M29 109L27 145L34 165L46 163L49 117Z M71 109L73 145L66 165L54 163L51 117Z" fill={back ? color('Piernas', 'Isquiotibiales') : color('Piernas', 'Cuádriceps')} />
      <path d="M34 166L30 193L34 212L45 210L46 165Z M66 166L70 193L66 212L55 210L54 165Z" fill={color('Pantorrillas', 'Piernas')} />
      <path d="M34 212L25 222H45V212Z M66 212L75 222H55V212Z" fill="#34524f" />
    </g>;
  return <svg
    className="fp-muscle-map"
    viewBox="0 0 220 246"
    role="img"
    aria-label={`Zonas musculares orientativas: ${muscles.join(', ')}`}
  >
      <g>{figure(false)}</g>
      <g transform="translate(120 0)">{figure(true)}</g>
      <g fill="currentColor" fontSize="10" textAnchor="middle">
        <text x="50" y="242">Frente</text>
        <text x="170" y="242">Espalda</text>
      </g>
    </svg>;
}
