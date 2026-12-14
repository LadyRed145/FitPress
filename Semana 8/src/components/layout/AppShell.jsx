import Icon from '../ui/Icon.jsx';
import KineticWaves from '../effects/KineticWaves.jsx';
const navigation = [{
  id: 'home',
  label: 'Inicio',
  icon: 'home'
}, {
  id: 'catalog',
  label: 'Catálogo',
  icon: 'catalog'
}, {
  id: 'plan',
  label: 'Mi plan',
  icon: 'plan'
}, {
  id: 'progress',
  label: 'Progreso',
  icon: 'progress'
}];
export default function AppShell({
  view,
  onNavigate,
  planCount,
  mainRef,
  children
}) {
  const current = view === 'detail' ? 'catalog' : view;
  return <div className="fp-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <aside className="fp-sidebar">
        <KineticWaves className="sidebar-waves" />
        <button type="button" className="fp-brand" aria-label="FitPress, inicio" onClick={() => onNavigate('home')}>
          <img src="./branding/fitpress.svg" alt="" width="48" height="44" />
          <span>Fit<span>Press</span></span>
        </button>
        <nav className="fp-nav" aria-label="Navegación principal">
        {navigation.map(item => <button
          type="button"
          key={item.id}
          data-cy={`${item.id}-nav`}
          aria-current={current === item.id ? 'page' : undefined}
          className={`fp-nav-item ${current === item.id ? 'is-active' : ''}`}
          onClick={() => onNavigate(item.id)}
        >
            <Icon name={item.icon} />
            <span>
              {item.label}
              {item.id === 'plan' ? ` (${planCount})` : ''}
            </span>
          </button>)}
      </nav>
        <div className="fp-sidebar-note">
          <Icon name="activity" />
          <span>Tu rendimiento,<br />bajo control.</span>
        </div>
      </aside>
      <div className="fp-workspace">
        <KineticWaves className="workspace-waves" />
        <main id="main-content" ref={mainRef} className="fp-main" tabIndex={-1}>{children}</main>
        <footer className="fp-footer">FitPress · Desarrollo Frontend II</footer>
      </div>
    </div>;
}
