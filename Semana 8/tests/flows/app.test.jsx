import '../support/msw/lifecycle.js';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../support/msw/server.js';
import App from '../../src/App.jsx';
import * as api from '../../src/lib/api.js';

// App precarga el catálogo incluso fuera de esa vista. Esperar la promesa
// original dentro de act evita que la actualización quede fuera de la prueba.
// El spy conserva la implementación real (fetch + MSW) y se restaura por Jest.
async function renderReadyApp() {
  const load = jest.spyOn(api, 'loadCatalog');
  const app = render(<App />);
  expect(load).toHaveBeenCalledTimes(1);
  await act(async () => {
    await Promise.allSettled(load.mock.results.map(({
      value
    }) => value));
  });
  return app;
}
test('lista, filtra, consulta detalle y registra el progreso', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByText('Fuerza Total');
  await user.click(screen.getByRole('button', {
    name: 'Fuerza'
  }));
  expect(screen.queryByText('Cycling Pro')).not.toBeInTheDocument();
  await user.click(screen.getAllByRole('button', {
    name: /Ver detalles/i
  })[0]);
  await screen.findByText('Sentadillas goblet');
  await user.click(screen.getByRole('button', {
    name: 'Agregar a mi plan'
  }));
  await user.click(await screen.findByRole('button', {
    name: 'Mi plan (1)'
  }));
  await user.click(screen.getByRole('checkbox'));
  expect(await screen.findByText('1/1')).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'Eliminar'
  }));
  expect(await screen.findByText('Agrega entrenamientos desde el catálogo.')).toBeInTheDocument();
});
test('recupera el catálogo tras error de REST', async () => {
  server.use(http.get('*/api/workouts', () => new HttpResponse(null, {
    status: 503
  })));
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByRole('alert');
  server.resetHandlers();
  await user.click(screen.getByRole('button', {
    name: 'Reintentar'
  }));
  await screen.findByText('Fuerza Total');
});
test('abre Inicio, Progreso y vuelve al catálogo desde la navegación', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  expect(screen.getByRole('heading', {
    name: /Supera tu propia versión\./i
  })).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'Progreso'
  }));
  expect(screen.getByRole('heading', {
    name: 'Tu progreso'
  })).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'FitPress, inicio'
  }));
  expect(screen.getByRole('button', {
    name: 'Inicio'
  })).toHaveAttribute('aria-current', 'page');
  await user.click(screen.getByRole('button', {
    name: 'Explorar catálogo'
  }));
  await screen.findByText('Fuerza Total');
});

// Regresión: no mostrar tiempo de entrenamiento sin sesiones completadas.
test('muestra cero minutos activos con el plan vacío', async () => {
  await renderReadyApp();
  expect(screen.getByText('0 min')).toBeInTheDocument();
});

// Un rechazo de escritura conserva el plan y permite reintentar.
test('conserva el plan al fallar el registro y recupera la operación', async () => {
  server.use(http.post('*/api/plan', () => new HttpResponse(null, {
    status: 503
  }), {
    once: true
  }));
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByText('Fuerza Total');
  await user.click(screen.getAllByRole('button', {
    name: /Ver detalles/i
  })[0]);
  await screen.findByText('Sentadillas goblet');
  await user.click(screen.getByRole('button', {
    name: 'Agregar a mi plan'
  }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Tu plan sigue intacto');
  expect(screen.getByRole('button', {
    name: 'Mi plan (0)'
  })).toBeInTheDocument();
  expect(localStorage.getItem('fitpress.plan.v1')).toBeNull();
  await user.click(screen.getByRole('button', {
    name: 'Reintentar cambio'
  }));
  await screen.findByRole('button', {
    name: 'Mi plan (1)'
  });
  await waitFor(() => expect(JSON.parse(localStorage.getItem('fitpress.plan.v1'))).toHaveLength(1));
});
test('busca entrenamientos y limpia filtros', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByText('Fuerza Total');
  await user.type(screen.getByRole('searchbox'), 'yoga');
  expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
  expect(screen.queryByText('Fuerza Total')).not.toBeInTheDocument();
  await user.type(screen.getByRole('searchbox'), ' inexistente');
  expect(screen.getByText('Sin coincidencias')).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'Limpiar filtros'
  }));
  expect(screen.getByText('Fuerza Total')).toBeInTheDocument();
});
test('permite navegar por semanas y consultar períodos', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Mi plan (0)'
  }));
  expect(screen.getByRole('heading', {
    name: 'Mi plan semanal'
  })).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'Semana siguiente'
  }));
  await user.click(screen.getByRole('button', {
    name: 'Hoy'
  }));
  await user.click(screen.getByRole('button', {
    name: 'Progreso'
  }));
  await user.click(screen.getByRole('button', {
    name: '7 días'
  }));
  expect(screen.getByRole('button', {
    name: '7 días'
  })).toHaveAttribute('aria-pressed', 'true');
});
test('permite saltar al contenido y enfoca la vista al navegar con teclado', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.tab();
  expect(screen.getByRole('link', {
    name: 'Saltar al contenido'
  })).toHaveFocus();
  await user.click(screen.getByRole('button', {
    name: 'Progreso'
  }));
  expect(screen.getByRole('main')).toHaveFocus();
  expect(screen.getByRole('heading', {
    name: 'Tu progreso'
  })).toBeInTheDocument();
});
test('expone los datos del gráfico como tabla consultable', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Progreso'
  }));
  await user.click(screen.getByRole('button', {
    name: '7 días'
  }));
  await user.click(screen.getByText('Ver datos del gráfico'));
  expect(screen.getByRole('table', {
    name: 'Sesiones completadas por fecha'
  })).toBeInTheDocument();
  expect(screen.getAllByRole('row')).toHaveLength(8);
});
test('muestra el consejo alimenticio de la rutina seleccionada', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByText('Fuerza Total');
  await user.click(screen.getAllByRole('button', {
    name: /Ver detalles/i
  })[0]);
  expect(await screen.findByRole('heading', {
    name: 'Energía y recuperación muscular'
  })).toBeInTheDocument();
  expect(screen.getByText('FitPress · Nutrición')).toBeInTheDocument();
});
test('reinicia Kinetic Shift en cada vista sin bloquear la navegación', async () => {
  const user = userEvent.setup();
  const {
    container
  } = await renderReadyApp();
  let previous = container.querySelector('.fp-view-sweep');
  const expectView = view => {
    const sweep = container.querySelector('.fp-view-sweep');
    expect(sweep).not.toBe(previous);
    expect(sweep).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.fp-view-stage')).toHaveAttribute('data-view', view);
    previous = sweep;
  };
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  expectView('catalog');
  await screen.findByText('Fuerza Total');
  expect(screen.getByRole('searchbox')).toHaveAttribute('name', 'workout-search');
  expect(screen.getByRole('button', {
    name: 'Nivel Todos'
  })).toHaveAttribute('id', 'workout-level');
  await user.click(screen.getAllByRole('button', {
    name: /Ver detalles/i
  })[0]);
  expectView('detail');
  await screen.findByText('Sentadillas goblet');
  await user.click(screen.getByRole('button', {
    name: 'Mi plan (0)'
  }));
  expectView('plan');
  await user.click(screen.getByRole('button', {
    name: 'Progreso'
  }));
  expectView('progress');
  await user.click(screen.getByRole('button', {
    name: 'Inicio'
  }));
  expectView('home');
});
test('filtra por nivel con el desplegable integrado y permite cerrarlo por teclado', async () => {
  const user = userEvent.setup();
  await renderReadyApp();
  await user.click(screen.getByRole('button', {
    name: 'Catálogo'
  }));
  await screen.findByText('Fuerza Total');
  const trigger = screen.getByRole('button', {
    name: 'Nivel Todos'
  });
  await user.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await user.click(screen.getByRole('button', {
    name: 'Principiante'
  }));
  expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
  expect(screen.queryByText('Fuerza Total')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  await user.click(trigger);
  await user.keyboard('{Escape}');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
  await user.click(trigger);
  await user.click(screen.getByRole('button', {
    name: 'Todos'
  }));
  expect(screen.getByText('Fuerza Total')).toBeInTheDocument();
});
