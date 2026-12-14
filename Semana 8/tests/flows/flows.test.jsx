import '../support/msw/lifecycle.js';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { graphql, HttpResponse } from 'msw';
import App from '../../src/App.jsx';
import { server } from '../support/msw/server.js';
import { dayKey, shiftDay } from '../../shared/dates.js';
import { planResponse } from '../../shared/plan-contract.js';
import { workouts } from '../../shared/workouts.js';
const id = 'strength-total';
const key = 'fitpress.plan.v1';
const today = dayKey();
const row = (workoutId = id, date = today) => planResponse('POST', null, {
  id: workoutId,
  date
}).body;
const go = async (user, name) => user.click(screen.getByRole('button', {
  name
}));
const detail = async user => {
  await go(user, 'Catálogo');
  await screen.findByText('Fuerza Total');
  await user.click(screen.getByRole('button', {
    name: 'Ver detalles',
    description: 'Fuerza Total'
  }));
};
test('consulta GraphQL falla y recupera ejercicios, beneficios, músculos y consejo correctos', async () => {
  const user = userEvent.setup();
  render(<App />);
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({
    errors: [{
      message: 'fallo'
    }]
  }), {
    once: true
  }));
  await detail(user);
  expect(await screen.findByRole('alert')).toHaveTextContent('Entrenamiento no disponible');
  await go(user, 'Reintentar');
  expect(await screen.findByText('Sentadillas goblet')).toBeInTheDocument();
  const item = workouts.find(w => w.id === id);
  await go(user, 'Beneficios');
  expect(screen.getByText(item.benefits[0])).toBeInTheDocument();
  await go(user, 'Descripción');
  expect(screen.getAllByText(item.description)).toHaveLength(2);
  await go(user, 'Músculos');
  expect(screen.getByRole('img', {
    name: /Zonas musculares orientativas/
  })).toHaveAttribute('aria-label', expect.stringContaining(item.muscles[0]));
  expect(screen.getByText(item.nutritionTip.advice)).toBeInTheDocument();
  await go(user, /Volver al catálogo/);
  expect(screen.getByText('Fuerza Total')).toBeInTheDocument();
});
test('combina búsqueda insensible a acentos, nivel y categoría con resultado exacto', async () => {
  const user = userEvent.setup();
  render(<App />);
  await go(user, 'Catálogo');
  await screen.findByText('Fuerza Total');
  await go(user, 'Flexibilidad');
  await go(user, 'Nivel Todos');
  await go(user, 'Principiante');
  await user.type(screen.getByRole('searchbox'), '  YÓGA  ');
  expect(screen.getByText('1 de 12 entrenamientos')).toBeInTheDocument();
  expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
  expect(screen.queryByText('Mobility Flow')).not.toBeInTheDocument();
  await go(user, 'Cardio');
  expect(screen.getByText('0 de 12 entrenamientos')).toBeInTheDocument();
  await go(user, 'Limpiar filtros');
  expect(screen.getByText('12 de 12 entrenamientos')).toBeInTheDocument();
});
test('reprograma una rutina y comprueba persistencia tras desmontar la aplicación', async () => {
  localStorage.setItem(key, JSON.stringify([row()]));
  const user = userEvent.setup();
  const app = render(<App />);
  await go(user, 'Mi plan (1)');
  const trigger = screen.getByRole('button', {
    name: 'Fecha de Fuerza Total'
  });
  await user.click(trigger);
  const panel = screen.getByRole('group', {
    name: 'Calendario: Fecha de Fuerza Total'
  });
  const target = shiftDay(today, 1);
  if (target.slice(0, 7) !== today.slice(0, 7)) await user.click(within(panel).getByRole('button', {
    name: 'Mes siguiente'
  }));
  await user.click(panel.querySelector(`[data-cy="pick-date-${target}"]`));
  await waitFor(() => expect(JSON.parse(localStorage.getItem(key))[0].date).toBe(target));
  app.unmount();
  render(<App />);
  await go(user, 'Mi plan (1)');
  if (!document.querySelector(`[data-cy="day-${target}"]`)) await go(user, 'Semana siguiente');
  await user.click(document.querySelector(`[data-cy="day-${target}"]`));
  expect(screen.getByText('Fuerza Total')).toBeInTheDocument();
});
test('datos legados y sesiones vencidas se muestran sin inventar fecha ni calorías', async () => {
  const old = {
    id: 'cardio',
    title: 'Rutina antigua',
    completed: true
  };
  const pending = row(id, shiftDay(today, -1));
  localStorage.setItem(key, JSON.stringify([old, pending]));
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByText('0 min')).toBeInTheDocument();
  expect(screen.getByText('Fuerza Total')).toBeInTheDocument();
  await go(user, 'Mi plan (2)');
  expect(screen.getByText('Rutina antigua')).toBeInTheDocument();
  expect(screen.getByText('Entrenamientos sin fecha')).toBeInTheDocument();
  if (!document.querySelector(`[data-cy="day-${pending.date}"]`)) await go(user, 'Semana anterior');
  await user.click(document.querySelector(`[data-cy="day-${pending.date}"]`));
  expect(screen.getByText('Pendiente de una fecha anterior')).toBeInTheDocument();
  await go(user, 'Progreso');
  expect(screen.getByText(/1 sesiones completadas de versiones anteriores/)).toBeInTheDocument();
});
test('gráfico, distribución y métricas reflejan sesiones reales y períodos', async () => {
  const rows = [{
    ...row(),
    completed: true,
    completedOn: today
  }, {
    ...row('hiit-express', shiftDay(today, -10)),
    completed: true,
    completedOn: shiftDay(today, -10)
  }];
  localStorage.setItem(key, JSON.stringify(rows));
  const user = userEvent.setup();
  render(<App />);
  await go(user, 'Progreso');
  expect(screen.getByText('75 min')).toBeInTheDocument();
  expect(screen.getByText('730')).toBeInTheDocument();
  expect(screen.getByRole('img', {
    name: 'Sesiones completadas por día: 2 en total'
  })).toBeInTheDocument();
  await go(user, '7 días');
  expect(screen.getByText('45 min')).toBeInTheDocument();
  expect(screen.getByText('320')).toBeInTheDocument();
  expect(screen.getByRole('img', {
    name: 'Sesiones completadas por día: 1 en total'
  })).toBeInTheDocument();
  await user.click(screen.getByText('Ver datos del gráfico'));
  const table = screen.getByRole('table');
  expect(within(table).getAllByRole('row')).toHaveLength(8);
  expect(within(table).getAllByRole('cell').map(x => x.textContent)).toEqual(['0', '0', '0', '0', '0', '0', '1']);
  await go(user, '90 días');
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(91);
});
test('semana de constancia y acceso a siguiente rutina desde inicio', async () => {
  const rows = workouts.slice(0, 7).map((w, i) => ({
    ...row(w.id, shiftDay(today, -i)),
    completed: true,
    completedOn: shiftDay(today, -i)
  }));
  rows.push(row(workouts[7].id));
  localStorage.setItem(key, JSON.stringify(rows));
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByText('7 días')).toBeInTheDocument();
  await go(user, 'Ver rutina');
  expect(await screen.findByRole('heading', {
    name: workouts[7].title
  })).toBeInTheDocument();
  expect(screen.getByRole('button', {
    name: 'En tu plan'
  })).toBeDisabled();
  await go(user, 'Progreso');
  expect(screen.getByText('Una semana de constancia')).toBeInTheDocument();
});
test('una escritura con almacenamiento bloqueado informa de la pérdida potencial en UI', async () => {
  const user = userEvent.setup();
  render(<App />);
  await detail(user);
  await screen.findByText('Sentadillas goblet');
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  await go(user, 'Agregar a mi plan');
  expect(await screen.findByRole('alert')).toHaveTextContent('Los cambios podrían perderse al recargar');
  expect(screen.getByRole('button', {
    name: 'Mi plan (1)'
  })).toBeInTheDocument();
});

// Regresión de gramática: una sesión completada debe mostrar "1 día", no "1 días".
test.each([0, 1, 2])('racha de %i días se muestra correctamente en Inicio y Progreso', async days => {
  const rows = workouts.slice(0, days).map((w, i) => ({
    ...row(w.id, shiftDay(today, -i)),
    completed: true,
    completedOn: shiftDay(today, -i)
  }));
  localStorage.setItem(key, JSON.stringify(rows));
  const user = userEvent.setup();
  render(<App />);
  const expected = `${days} ${days === 1 ? 'día' : 'días'}`;
  expect(screen.getByText(expected, {
    exact: true
  })).toBeInTheDocument();
  await go(user, 'Progreso');
  expect(screen.getByText(expected, {
    exact: true
  })).toBeInTheDocument();
});
