import WorkoutCard from './WorkoutCard.jsx';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Resource from '../../components/ui/Resource.jsx';
import Icon from '../../components/ui/Icon.jsx';
import LevelFilter from '../../components/ui/LevelFilter.jsx';
import { categories } from '../../lib/metrics.js';
const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export default function WorkoutCatalog({
  resource,
  category,
  setCategory,
  onSelect
}) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('Todos');
  return <section aria-label="Catálogo" className="fp-section">
      <p className="eyebrow">Encuentra tu ritmo</p>
      <h1>Catálogo de entrenamientos</h1>
      <p>Explora rutinas diseñadas para tus objetivos.</p>
      <div className="fp-catalog-tools">
        <label className="fp-search">
          <Icon name="search" />
          <input
            id="workout-search"
            name="workout-search"
            type="search"
            aria-label="Buscar entrenamientos"
            placeholder="Buscar entrenamientos..."
            value={query}
            onChange={event => setQuery(event.target.value)}
            data-cy="workout-search"
          />
        </label>
        <LevelFilter value={level} onChange={setLevel} />
      </div>
      <div className="fp-chip-row" role="group" aria-label="Categorías de entrenamientos">{['Todas', ...categories].map(item => <button
        key={item}
        type="button"
        className={`fp-chip ${category === item ? 'is-active' : ''}`}
        aria-pressed={category === item}
        onClick={() => setCategory(item)}
      >{item}</button>)}</div>
      <Resource resource={resource}>{items => {
        const search = normalize(query);
        const visible = items.filter(item => (category === 'Todas' || item.category === category) && (level === 'Todos' || item.level === level) && normalize(`${item.title} ${item.category}`).includes(search));
        return <><p className="fp-result-count" aria-live="polite">{visible.length} de {items.length} entrenamientos</p>{visible.length ? <div className="cards cards--catalog">{visible.map(item => <WorkoutCard key={item.id} item={item} onSelect={onSelect} />)}</div> : <GlassCard className="fp-empty">
            <Icon name="search" />
            <h2>Sin coincidencias</h2>
            <p>No hay entrenamientos disponibles.</p>
            <Button variant="secondary" onClick={() => {
              setQuery('');
              setLevel('Todos');
              setCategory('Todas');
            }}>Limpiar filtros</Button>
          </GlassCard>}</>;
      }}</Resource>
    </section>;
}
