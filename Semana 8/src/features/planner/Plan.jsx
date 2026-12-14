import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Icon from '../../components/ui/Icon.jsx';
import ScheduledWorkout from './ScheduledWorkout.jsx';
import { dayKey, isDay, shiftDay, weekDays, shortDay, longDate } from '../../../shared/dates.js';
import { summarize } from '../../lib/metrics.js';
const labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export default function Plan({
  plan,
  completed,
  busy,
  onToggle,
  onRemove,
  onReschedule,
  onNavigate,
  onSelect
}) {
  const today = dayKey();
  const [selected, setSelected] = useState(today);
  const week = weekDays(selected);
  const summary = summarize(plan.filter(item => week.includes(item.date)));
  const counts = new Map();
  for (const item of plan) counts.set(item.date, (counts.get(item.date) ?? 0) + 1);
  const visible = plan.filter(item => item.date === selected);
  const undated = plan.filter(item => !isDay(item.date));
  const props = {
    busy,
    onToggle,
    onRemove,
    onReschedule,
    onSelect,
    today
  };
  return <section aria-label="Mi plan" className="fp-section">
      <p className="eyebrow">Organiza tu entrenamiento</p>
      <div className="fp-heading-row">
        <h1>Mi plan semanal</h1>
        <Button onClick={() => onNavigate('catalog')}><Icon name="plus" /> Agregar entrenamiento</Button>
      </div>
      <p className="stat"><strong>{completed}/{plan.length}</strong> entrenamientos completados en tu plan</p>
      <GlassCard className="fp-calendar">
        <div className="fp-heading-row">
          <h2 aria-live="polite"><Icon name="plan" /> {shortDay(week[0])} — {shortDay(week[6])}</h2>
          <div className="fp-calendar-controls">
            <button
              type="button"
              className="fp-icon-button"
              aria-label="Semana anterior"
              onClick={() => setSelected(shiftDay(selected, -7))}
            ><Icon name="left" /></button>
            <button type="button" className="fp-chip" onClick={() => setSelected(today)}>Hoy</button>
            <button
              type="button"
              className="fp-icon-button"
              aria-label="Semana siguiente"
              onClick={() => setSelected(shiftDay(selected, 7))}
            ><Icon name="right" /></button>
          </div>
        </div>
        <div className="fp-week-days" role="group" aria-label="Días de la semana">{week.map((date, i) => <button
          key={date}
          type="button"
          data-cy={`day-${date}`}
          aria-label={`${longDate(date)}, ${counts.get(date) ?? 0} sesiones`}
          aria-current={date === today ? 'date' : undefined}
          aria-pressed={selected === date}
          className={`fp-day ${selected === date ? 'is-active' : ''}`}
          onClick={() => setSelected(date)}
        >
            <span>{labels[i]}</span>
            <strong>{date.slice(-2)}</strong>
            <small>{counts.get(date) ?? 0} ses.</small>
          </button>)}</div>
        <div className="fp-heading-row">
          <p>Progreso de la semana</p>
          <strong>{summary.percent}%</strong>
        </div>
        <div
          className="fp-mini-track"
          role="progressbar"
          aria-label="Progreso semanal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.percent}
        ><span style={{
          width: `${summary.percent}%`
        }} /></div>
      </GlassCard>
      <h2 aria-live="polite">{selected === today ? 'Hoy' : shortDay(selected)}</h2>
      {visible.length ? <div className="fp-plan-list">{visible.map(item => <ScheduledWorkout key={item.id} item={item} {...props} />)}</div> : <GlassCard className="fp-empty">
        <Icon name="plan" />
        <h2>{plan.length ? 'Día libre' : 'Tu primer entrenamiento te espera'}</h2>
        <p>{plan.length ? 'No tienes sesiones programadas para este día.' : 'Agrega entrenamientos desde el catálogo.'}</p>
        <Button onClick={() => onNavigate('catalog')}><Icon name="plus" /> Explorar rutinas</Button>
      </GlassCard>}
      {undated.length > 0 && <><h2>Entrenamientos sin fecha</h2><p>Registros de versiones anteriores. Asígnales una fecha para incluirlos en el calendario.</p>{undated.map(item => <ScheduledWorkout key={item.id} item={item} {...props} />)}</>}
    </section>;
}
