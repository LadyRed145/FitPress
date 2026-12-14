const paths = {
  up: <path d="m5 15 7-7 7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  nutrition: <><path d="M12 7c-3-3-8-2-8 4 0 5 3 10 6 10 1 0 1-1 2-1s1 1 2 1c3 0 6-5 6-10 0-6-5-7-8-4ZM12 7c0-4 3-5 5-5" /><path d="M12 7 9 3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l4 2" /></>,
  flame: <path d="M12 2c4 6 7 8 7 13a7 7 0 0 1-14 0c0-3 2-6 4-8 0 4 2 4 2 4s2-4 1-9Z" />,
  trophy: <><path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 14v5m-5 2h10" /></>,
  dumbbell: <path d="M3 8v8m3-10v12m12-12v12m3-10v8M6 12h12" />,
  search: <><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  home: <><path d="m3 10 9-7 9 7v10H3z" /><path d="M9 20v-7h6v7" /></>,
  catalog: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  plan: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4" /></>,
  progress: <><path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5" /><path d="m6 8 5-4 4 1 5-3" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  check: <path d="m5 12 4 4L19 6" />,
  activity: <path d="M2 12h5l3-8 4 16 3-8h5" />
};
export default function Icon({
  name,
  className = ''
}) {
  return <svg
    className={`fp-icon ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >{paths[name]}</svg>;
}
