import { useState, useLayoutEffect, useRef } from 'react';
import { loadCatalog } from './lib/api.js';
import { usePlan } from './hooks/usePlan.js';
import Button from './components/ui/Button.jsx';
import { useResourceState } from './hooks/useResourceState.js';
import AppShell from './components/layout/AppShell.jsx';
import Dashboard from './features/dashboard/Dashboard.jsx';
import WorkoutCatalog from './features/workouts/WorkoutCatalog.jsx';
import WorkoutDetail from './features/workouts/WorkoutDetail.jsx';
import Plan from './features/planner/Plan.jsx';
import Progress from './features/progress/Progress.jsx';
const loadCachedCatalog = options => loadCatalog({
  ...options,
  cache: true
});
export default function App() {
  const [view, setView] = useState('home');
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('Todas');
  const personal = usePlan();
  const {
    plan,
    busy,
    failure,
    storageWarning
  } = personal;
  const catalog = useResourceState('catalog', loadCachedCatalog);
  const mainRef = useRef(null);
  const previousPage = useRef(null);
  const page = view === 'detail' ? `detail:${selected}` : view;
  useLayoutEffect(() => {
    if (previousPage.current !== null && previousPage.current !== page) {
      mainRef.current?.focus({
        preventScroll: true
      });
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    }
    previousPage.current = page;
  }, [page]);
  const openWorkout = id => {
    setSelected(id);
    setView('detail');
  };
  const completed = plan.filter(item => item.completed).length;
  return <AppShell view={view} onNavigate={setView} planCount={plan.length} mainRef={mainRef}>
      <p className="fp-sr-only" role="status" aria-atomic="true">{busy ? 'Guardando cambio en tu plan…' : personal.notice}</p>
      {failure && <div className="fp-error" role="alert">
        <p>{failure.message}</p>
        <Button onClick={personal.retry} disabled={busy}>Reintentar cambio</Button>
        <Button variant="secondary" onClick={personal.dismiss}>Descartar aviso</Button>
      </div>}
      {storageWarning && <p role="alert">El navegador no pudo guardar el plan. Los cambios podrían perderse al recargar.</p>}
      <div className="fp-view-sweep" key={`sweep:${page}`} aria-hidden="true" />
      <div className="fp-view-stage" key={page} data-view={view}>
        {view === 'home' && <Dashboard plan={plan} onNavigate={setView} onSelect={openWorkout} />}
        {view === 'catalog' && <WorkoutCatalog resource={catalog} category={category} setCategory={setCategory} onSelect={openWorkout} />}
        {view === 'detail' && <WorkoutDetail
          key={selected}
          id={selected}
          added={plan.some(item => item.id === selected)}
          busy={busy}
          onAdd={personal.add}
          onBack={() => setView('catalog')}
        />}
        {view === 'plan' && <Plan
          plan={plan}
          completed={completed}
          busy={busy}
          onToggle={personal.toggle}
          onRemove={personal.remove}
          onReschedule={personal.reschedule}
          onNavigate={setView}
          onSelect={openWorkout}
        />}
        {view === 'progress' && <Progress plan={plan} />}
      </div>
    </AppShell>;
}
