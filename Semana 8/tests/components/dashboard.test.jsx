import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../../src/features/dashboard/Dashboard.jsx';
import Resource from '../../src/components/ui/Resource.jsx';
import { dayKey, shiftDay } from '../../shared/dates.js';
import { nextWorkout } from '../../src/lib/metrics.js';
const today = dayKey();
const base = {
  id: 'a',
  title: 'Rutina antigua',
  completed: false
};
test('próxima sesión conserva orden en empate, omite completadas y acepta legado', async () => {
  const plan = [{
    ...base,
    id: 'finished',
    completed: true,
    date: shiftDay(today, -2)
  }, base, {
    ...base,
    id: 'later',
    date: shiftDay(today, 1)
  }];
  expect(nextWorkout(plan, today)).toBe(base);
  expect(nextWorkout([])).toBeUndefined();
  const select = jest.fn();
  const navigate = jest.fn();
  const user = userEvent.setup();
  const {
    rerender
  } = render(<Dashboard plan={plan} onNavigate={navigate} onSelect={select} />);
  expect(screen.getByText('Sin fecha · 0 min')).toBeInTheDocument();
  await user.click(screen.getByRole('button', {
    name: 'Ver rutina'
  }));
  expect(select).toHaveBeenCalledWith('a');
  rerender(<Dashboard plan={[]} onNavigate={navigate} onSelect={select} />);
  await user.click(screen.getByRole('button', {
    name: 'Explorar catálogo'
  }));
  await user.click(screen.getByRole('button', {
    name: 'Ver mi plan'
  }));
  expect(navigate.mock.calls).toEqual([['catalog'], ['plan']]);
});
test('un recurso inactivo no invoca el render de datos', () => {
  const children = jest.fn();
  const {
    container
  } = render(<Resource resource={{
    status: 'idle'
  }}>{children}</Resource>);
  expect(container).toBeEmptyDOMElement();
  expect(children).not.toHaveBeenCalled();
});
