import { useCallback, useState } from 'react';
import { loadDetail } from '../../lib/api.js';
import { useResourceState } from '../../hooks/useResourceState.js';
import { dayKey, isDay } from '../../../shared/dates.js';
import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Resource from '../../components/ui/Resource.jsx';
import Icon from '../../components/ui/Icon.jsx';
import MuscleMap from '../../components/charts/MuscleMap.jsx';
import DatePicker from '../../components/ui/DatePicker.jsx';
import MuscleTags from './MuscleTags.jsx';

const tabs = ['Ejercicios', 'Descripción', 'Beneficios', 'Músculos'];

export default function WorkoutDetail({ id, onAdd, added, busy, onBack }) {
  const load = useCallback((options) => loadDetail(id, { ...options, cache: true }), [id]);
  const resource = useResourceState(id, load);
  const [tab, setTab] = useState('Ejercicios');
  const [date, setDate] = useState(dayKey);

  return (
    <section aria-label="Detalle del entrenamiento" className="fp-section">
      <Button variant="secondary" onClick={onBack}>← Volver al catálogo</Button>
      <Resource resource={resource}>
        {(item) => (
          <>
            <GlassCard className="fp-detail-card fp-detail-hero">
              <div className="fp-detail-media"><img src={item.detailImage || item.image} alt=""/></div>
              <div className="fp-detail-copy">
                <p className="eyebrow">{item.category}</p>
                <h1>{item.title}</h1>
                <div className="fp-detail-facts">
                  <span><Icon name="clock"/> {item.duration} min</span>
                  <span><Icon name="progress"/> {item.level}</span>
                  <span><Icon name="flame"/> {item.calories} kcal est.</span>
                </div>
                <p>{item.description}</p>
                <DatePicker label="Fecha del entrenamiento" value={date} onChange={setDate} disabled={added || busy}/>
                <Button data-cy="add-workout" disabled={added || busy || !isDay(date)} onClick={() => onAdd(item, date)}>
                  {added ? 'En tu plan' : 'Agregar a mi plan'} <Icon name={added ? 'check' : 'plus'}/>
                </Button>
              </div>
            </GlassCard>
            <div className="fp-detail-grid">
              <GlassCard>
                <div className="fp-chip-row" role="group" aria-label="Información del entrenamiento">
                  {tabs.map((label) => (
                    <button key={label} className={`fp-chip ${tab === label ? 'is-active' : ''}`} type="button" aria-pressed={tab === label} onClick={() => setTab(label)}>{label}</button>
                  ))}
                </div>
                {tab === 'Ejercicios' && (
                  <ul className="fp-list">
                    {item.exercises.map((exercise) => (
                      <li key={exercise.name}>
                        <strong><Icon name="dumbbell"/> {exercise.name}</strong>
                        <span>{exercise.reps}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {tab === 'Descripción' && <p>{item.description}</p>}
                {tab === 'Beneficios' && (
                  <ul className="fp-list fp-list--bullets">{item.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
                )}
                {tab === 'Músculos' && <MuscleTags muscles={item.muscles}/>}
              </GlassCard>
              <GlassCard>
                <p className="fp-card-label"><Icon name="activity"/> Músculos principales</p>
                <MuscleMap muscles={item.muscles}/>
                <MuscleTags muscles={item.muscles}/>
                <p>Grupos musculares asociados a esta rutina.</p>
              </GlassCard>
            </div>
            <GlassCard className="fp-nutrition">
              <div className="fp-nutrition-icon"><Icon name="nutrition"/></div>
              <div>
                <p className="eyebrow">FitPress · Nutrición</p>
                <h2>{item.nutritionTip.title}</h2>
                <p>{item.nutritionTip.advice}</p>
                <p className="fp-nutrition-note">Orientación general: adapta los alimentos a tus necesidades y tolerancia.</p>
              </div>
            </GlassCard>
          </>
        )}
      </Resource>
    </section>
  );
}
