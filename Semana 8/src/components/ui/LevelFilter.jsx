import { useDisclosure } from '../../hooks/useDisclosure.js';
import { useId } from 'react';
import Icon from './Icon.jsx';
import { levels } from '../../../shared/validation.js';
const options = ['Todos', ...levels];

// Un control integrado evita ventanas nativas fuera del viewport.
export default function LevelFilter({
  value,
  onChange
}) {
  const id = useId();
  const {
    expanded: open,
    setOpen,
    trigger,
    close,
    onKeyDown
  } = useDisclosure();
  return <div
    className="fp-level"
    onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}
    onKeyDown={onKeyDown}
  >
      <span id={`${id}-label`}>Nivel</span>
      <div className="fp-level-control">
        <button
          type="button"
          id="workout-level"
          ref={trigger}
          className="fp-level-trigger"
          data-cy="workout-level"
          aria-labelledby={`${id}-label ${id}-value`}
          aria-expanded={open}
          aria-controls={open ? `${id}-options` : undefined}
          onClick={() => setOpen(previous => !previous)}
        >
          <span id={`${id}-value`}>{value}</span>
          <Icon name={open ? 'up' : 'down'} />
        </button>
        {open && <div className="fp-level-options" id={`${id}-options`} role="group" aria-label="Niveles de dificultad">
        {options.map(level => <button
          key={level}
          type="button"
          className="fp-level-option"
          aria-pressed={value === level}
          onClick={() => {
          onChange(level);
          close();
        }}
        >
            <span>{level}</span>
            {value === level && <Icon name="check" />}
          </button>)}
      </div>}
      </div>
    </div>;
}
