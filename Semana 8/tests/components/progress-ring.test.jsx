import { render, screen } from '@testing-library/react';
import ProgressRing from '../../src/components/ui/ProgressRing.jsx';
test.each([[-5, 0], [0, 0], [50, 50], [120, 100], [NaN, 0]])('anillo limita %p a %p', (input, expected) => {
  render(<ProgressRing value={input} />);
  expect(screen.getByRole('img', {
    name: `Progreso: ${expected}%`
  })).toBeInTheDocument();
});
