import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import DatePicker from '../../components/ui/DatePicker.jsx';
export default function ScheduledWorkout({
  item,
  busy,
  onToggle,
  onRemove,
  onReschedule,
  onSelect,
  today
}) {
  return <GlassCard className={`fp-plan-card fp-plan-row ${item.completed ? 'is-completed' : ''} ${item.image ? '' : 'is-no-image'}`}>
      {item.image && <div className="fp-plan-card-media"><img src={item.image} alt="" /></div>}
      <div className="fp-plan-card-copy">
        <p className="eyebrow">{item.category || 'Entrenamiento'}</p>
        <h3 id={`plan-title-${item.id}`}>{item.title}</h3>
        {Number.isFinite(item.duration) && <p>{item.duration} min · {item.level || 'Sin nivel'}</p>}
        <DatePicker
          label="Reprogramar"
          accessibleLabel={`Fecha de ${item.title}`}
          value={item.date}
          disabled={busy}
          onChange={date => onReschedule(item.id, date)}
        />
        {!item.completed && item.date && item.date < today && <p className="fp-overdue">Pendiente de una fecha anterior</p>}
      </div>
      <div className="fp-plan-actions">
        <label className="fp-completion"><input
          id={`complete-${item.id}`}
          name={`complete-${item.id}`}
          data-cy={`complete-${item.id}`}
          type="checkbox"
          aria-describedby={`plan-title-${item.id}`}
          disabled={busy}
          checked={item.completed}
          onChange={() => onToggle(item.id)}
        /> Completado</label>
        <Button variant="secondary" aria-describedby={`plan-title-${item.id}`} onClick={() => onSelect(item.id)}>Ver rutina</Button>
        <Button
          variant="secondary"
          aria-describedby={`plan-title-${item.id}`}
          disabled={busy}
          onClick={() => onRemove(item.id)}
        >Eliminar</Button>
      </div>
    </GlassCard>;
}
