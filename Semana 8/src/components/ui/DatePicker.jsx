import { useDisclosure } from '../../hooks/useDisclosure.js';
import { useId, useState } from 'react';
import { dayKey, isDay, shiftDay, weekDays, longDate } from '../../../shared/dates.js';
import Icon from './Icon.jsx';
const weekdays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
const monthLabel = value => new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', {
  month: 'long',
  year: 'numeric'
});
const monthStart = value => `${value.slice(0, 7)}-01`;
function moveMonth(value, offset) {
  const date = new Date(`${monthStart(value)}T12:00:00`);
  date.setMonth(date.getMonth() + offset);
  const result = dayKey(date);
  return isDay(result) ? result : value;
}

// Calendario en el flujo normal: no depende de ventanas emergentes del navegador.
export default function DatePicker({
  label,
  accessibleLabel = label,
  value,
  onChange,
  disabled = false
}) {
  const id = useId();
  const today = dayKey();
  const {
    expanded,
    setOpen,
    trigger,
    close,
    onKeyDown
  } = useDisclosure(disabled);
  const [month, setMonth] = useState(() => monthStart(isDay(value) ? value : today));
  // No calcular 42 fechas por cada tarjeta mientras su calendario está cerrado.
  const start = expanded ? weekDays(month)[0] : null;
  const days = expanded ? Array.from({
    length: 42
  }, (_, index) => shiftDay(start, index)) : [];
  const previous = expanded ? moveMonth(month, -1) : month;
  const next = expanded ? moveMonth(month, 1) : month;
  function choose(date) {
    close();
    if (date !== value) onChange(date);
  }
  return <div className="fp-date-field fp-date-picker" onKeyDown={onKeyDown}>
      <span id={`${id}-label`}>{label}</span>
      <button
        type="button"
        ref={trigger}
        className="fp-date-trigger"
        aria-label={accessibleLabel}
        aria-describedby={`${id}-value`}
        aria-expanded={expanded}
        aria-controls={expanded ? `${id}-panel` : undefined}
        disabled={disabled}
        onClick={() => {
      if (expanded) close();else {
        setMonth(monthStart(isDay(value) ? value : today));
        setOpen(true);
      }
    }}
      >
        <Icon name="plan" />
        <span id={`${id}-value`}>{isDay(value) ? longDate(value) : 'Seleccionar fecha'}</span>
        <Icon name={expanded ? 'up' : 'down'} />
      </button>
      {expanded && <div className="fp-date-panel" id={`${id}-panel`} role="group" aria-label={`Calendario: ${accessibleLabel}`}>
        <div className="fp-date-month">
          <button
            type="button"
            className="fp-icon-button"
            aria-label="Mes anterior"
            disabled={previous === month}
            onClick={() => setMonth(previous)}
          ><Icon name="left" /></button>
          <strong aria-live="polite">{monthLabel(month)}</strong>
          <button
            type="button"
            className="fp-icon-button"
            aria-label="Mes siguiente"
            disabled={next === month}
            onClick={() => setMonth(next)}
          ><Icon name="right" /></button>
        </div>
        <div className="fp-date-grid">
          {weekdays.map(day => <span key={day} className="fp-date-weekday" aria-hidden="true">{day}</span>)}
          {days.map((date, index) => date.slice(0, 7) !== month.slice(0, 7) || !isDay(date) ? <span key={`blank-${index}`} aria-hidden="true" /> : <button
            type="button"
            key={date}
            data-cy={`pick-date-${date}`}
            className={`fp-date-day ${date === value ? 'is-selected' : ''}`}
            aria-label={longDate(date)}
            aria-pressed={date === value}
            aria-current={date === today ? 'date' : undefined}
            onClick={() => choose(date)}
          >{Number(date.slice(-2))}</button>)}
        </div>
        <div className="fp-date-footer">
          <button type="button" className="fp-chip" onClick={() => choose(today)}>Hoy</button>
          <button type="button" className="fp-chip" onClick={close}>Cerrar calendario</button>
        </div>
      </div>}
    </div>;
}
