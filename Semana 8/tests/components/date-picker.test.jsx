import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { dayKey } from '../../shared/dates.js';
import DatePicker from '../../src/components/ui/DatePicker.jsx';
test('abre el calendario junto al campo, cambia de mes y selecciona una fecha', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  render(<DatePicker label="Fecha del entrenamiento" value="2026-12-13" onChange={onChange} />);
  const trigger = screen.getByRole('button', {
    name: 'Fecha del entrenamiento'
  });
  await user.click(trigger);
  const calendar = screen.getByRole('group', {
    name: 'Calendario: Fecha del entrenamiento'
  });
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await user.click(within(calendar).getByRole('button', {
    name: 'Mes siguiente'
  }));
  expect(within(calendar).getByText(/enero.*2027/i)).toBeInTheDocument();
  await user.click(calendar.querySelector('[data-cy="pick-date-2027-01-15"]'));
  expect(onChange).toHaveBeenCalledWith('2027-01-15');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
});
test('Escape cierra el calendario y un control deshabilitado no abre', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const {
    rerender
  } = render(<DatePicker label="Reprogramar" value="" onChange={onChange} />);
  const trigger = screen.getByRole('button', {
    name: 'Reprogramar'
  });
  await user.click(trigger);
  await user.keyboard('{Escape}');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(onChange).not.toHaveBeenCalled();
  rerender(<DatePicker label="Reprogramar" value="" onChange={onChange} disabled />);
  expect(trigger).toBeDisabled();
});
const today = dayKey();
const go = async (user, name) => user.click(screen.getByRole('button', {
  name
}));
test('calendario: volver al mes anterior, elegir hoy y no notificar el mismo día', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  render(<DatePicker label="Fecha" value={today} onChange={onChange} />);
  await go(user, 'Fecha');
  await go(user, 'Mes anterior');
  await go(user, 'Mes siguiente');
  await go(user, 'Hoy');
  expect(onChange).not.toHaveBeenCalled();
  await go(user, 'Fecha');
  await go(user, 'Cerrar calendario');
  expect(screen.getByRole('button', {
    name: 'Fecha'
  })).toHaveFocus();
});
