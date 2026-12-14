import GlassCard from '../../components/ui/GlassCard.jsx';
import Icon from '../../components/ui/Icon.jsx';
export default function ProgressMetrics({
  stats
}) {
  return <div className="fp-progress-metrics" aria-live="polite" aria-atomic="true">{[{
      label: 'Calorías estimadas',
      value: stats.calories,
      icon: 'flame',
      tone: 'energy'
    }, {
      label: 'Tiempo activo',
      value: `${stats.minutes} min`,
      icon: 'clock',
      tone: 'aqua'
    }, {
      label: 'Entrenamientos completados',
      value: stats.completed,
      icon: 'dumbbell',
      tone: 'volt'
    }, {
      label: 'Cumplimiento del plan',
      value: `${stats.percent}%`,
      icon: 'trophy',
      tone: 'gold'
    }].map(metric => <GlassCard key={metric.label} className={`fp-stat-card fp-tone-${metric.tone}`}>
        <Icon name={metric.icon} />
        <strong className="fp-metric">{metric.value}</strong>
        <p>{metric.label}</p>
      </GlassCard>)}</div>;
}
