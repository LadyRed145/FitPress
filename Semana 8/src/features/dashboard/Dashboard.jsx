import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Icon from '../../components/ui/Icon.jsx';
import KineticWaves from '../../components/effects/KineticWaves.jsx';
import ProgressRing from '../../components/ui/ProgressRing.jsx';
import { summarize, weeklyPlan, currentStreak, nextWorkout } from '../../lib/metrics.js';
import { dayKey, shortDay, isDay, formatDays } from '../../../shared/dates.js';
export default function Dashboard({
  plan,
  onNavigate,
  onSelect
}) {
  const today = dayKey();
  const week = summarize(weeklyPlan(plan, today));
  const totals = summarize(plan);
  const streak = currentStreak(plan, today);
  const next = nextWorkout(plan, today);
  return <div className="fp-dashboard">
      <section className="fp-hero" aria-labelledby="hero-title">
        <KineticWaves />
        <div className="fp-hero-copy">
          <p className="eyebrow">Tu rendimiento, bajo control</p>
          <h1 id="hero-title">
            <span>Supera tu</span>
            {' '}
            <span>propia <em>versión.</em></span>
          </h1>
          <p>Entrena con intención. Progresa con claridad.</p>
          <Button onClick={() => onNavigate('plan')}>Ver mi plan <Icon name="arrow" /></Button>
        </div>
        <div className="fp-hero-media" aria-hidden="true"><img src="/images/heroes/home-hero.webp" alt="" /></div>
      </section>
      <section className="fp-metric-grid fp-metric-grid--dashboard" aria-label="Resumen del plan">
        <GlassCard>
          <p className="fp-card-label"><Icon name="progress" /> Progreso semanal</p>
          <div className="fp-inline-metric">
            <ProgressRing value={week.percent} />
            <div className="fp-stack-copy">
              <p className="stat"><strong>{week.completed}/{week.total}</strong> entrenamientos</p>
              <p>{week.calories} kcal estimadas</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard>
          <p className="fp-card-label"><Icon name="clock" /> Tiempo activo</p>
          <strong className="fp-metric">{totals.minutes} min</strong>
          <p>Sesiones completadas del plan.</p>
          <div className="fp-mini-track"><span style={{
            width: `${totals.percent}%`
          }} /></div>
        </GlassCard>
        <GlassCard className="fp-streak-card">
          <p className="fp-card-label"><Icon name="flame" /> Tu racha</p>
          <strong className="fp-metric">{formatDays(streak)}</strong>
          <p>{streak ? 'Sigue construyendo constancia.' : 'Tu primer paso empieza hoy.'}</p>
          <Icon name="trophy" className="fp-watermark" />
        </GlassCard>
      </section>
      <section className="fp-dashboard-bottom" aria-label="Próximo entrenamiento y motivación">
        <GlassCard>
          <p className="fp-card-label"><Icon name="plan" /> Próximo entrenamiento</p>
          {next ? <div className="fp-next-workout">
            {next.image && <img src={next.image} alt="" />}
            <div>
              <h3>{next.title}</h3>
              <p>{isDay(next.date) ? `${next.date === today ? 'Hoy' : shortDay(next.date)} · ` : 'Sin fecha · '}{next.duration || 0} min</p>
            </div>
            <Button onClick={() => onSelect(next.id)}>Ver rutina <Icon name="arrow" /></Button>
          </div> : <><p>No tienes entrenamientos pendientes.</p><Button variant="secondary" onClick={() => onNavigate('catalog')}>Explorar catálogo <Icon name="arrow" /></Button></>}
        </GlassCard>
        <GlassCard className="fp-motivation">
          <KineticWaves />
          <p className="eyebrow">Mentalidad FitPress</p>
          <h2>Pequeños avances,<br />grandes cambios.</h2>
          <p>Haz que cada sesión cuente.</p>
        </GlassCard>
      </section>
    </div>;
}
