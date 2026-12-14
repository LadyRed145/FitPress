import { useState } from 'react';
import GlassCard from '../../components/ui/GlassCard.jsx';
import ProgressRing from '../../components/ui/ProgressRing.jsx';
import Icon from '../../components/ui/Icon.jsx';
import PerformanceChart from '../../components/charts/PerformanceChart.jsx';
import { currentStreak, periodMetrics } from '../../lib/metrics.js';
import { isDay, formatDays } from '../../../shared/dates.js';
import ProgressMetrics from './ProgressMetrics.jsx';
import CategoryDistribution from './CategoryDistribution.jsx';
export default function Progress({
  plan
}) {
  const [period, setPeriod] = useState(30);
  const stats = periodMetrics(plan, period);
  const streak = currentStreak(plan);
  const undated = plan.filter(item => item.completed && !isDay(item.completedOn)).length;
  return <section className="fp-section" aria-label="Progreso">
      <p className="eyebrow">Cada avance cuenta</p>
      <div className="fp-heading-row">
        <h1>Tu progreso</h1>
        <div className="fp-chip-row" role="group" aria-label="Período de progreso">{[7, 30, 90].map(days => <button
          type="button"
          key={days}
          aria-pressed={period === days}
          className={`fp-chip ${period === days ? 'is-active' : ''}`}
          onClick={() => setPeriod(days)}
        >{days} días</button>)}</div>
      </div>
      <p>Analiza tu evolución y mantén el ritmo. Estadísticas del plan actual.</p>
      <ProgressMetrics stats={stats} />
      <div className="fp-progress-grid">
        <GlassCard>
          <p className="fp-card-label"><Icon name="progress" /> Evolución de entrenamientos</p>
          <PerformanceChart counts={stats.counts} />
          <p>Sesiones completadas por día de registro.</p>
        </GlassCard>
        <GlassCard className="fp-streak-panel">
          <p className="fp-card-label"><Icon name="flame" /> Tu racha actual</p>
          <strong className="fp-metric">{formatDays(streak)}</strong>
          <ProgressRing value={stats.percent} />
          <p>{stats.scheduled ? `Cumplimiento de ${stats.scheduled} sesiones programadas en el período.` : 'Sin sesiones programadas en este período.'}</p>
        </GlassCard>
        <CategoryDistribution stats={stats} />
        <GlassCard className="fp-achievement">
          <Icon name="trophy" />
          <h2>{streak >= 7 ? 'Una semana de constancia' : stats.completed ? '¡Sigue así!' : 'Tu historia empieza aquí'}</h2>
          <p>{streak >= 7 ? 'Has registrado siete o más días consecutivos de actividad.' : 'Cada entrenamiento completado suma a tu objetivo.'}</p>
        </GlassCard>
      </div>
      {undated > 0 && <p>Hay {undated} sesiones completadas de versiones anteriores sin fecha de realización. No se incluyen en las estadísticas por período.</p>}
    </section>;
}
