import { dayKey } from '../../shared/dates.js';
import { useRef, useState } from 'react';
import { registerWorkout, updateWorkout, deleteWorkout } from '../lib/api.js';
import { addWorkout, readPlan, removeWorkout, savePlan, setWorkoutCompleted } from '../lib/plan.js';
export function usePlan() {
  const [plan, setPlan] = useState(readPlan);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const locked = useRef(false);
  async function execute(action) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setNotice('');
    setFailure(null);
    try {
      let next = plan;
      if (action.type === 'add') next = addWorkout(plan, await registerWorkout(action.id, action.date));else if (action.type === 'update') {
        const result = await updateWorkout(action.id, action.completed, action.date);
        const changes = action.date !== undefined ? {
          date: result.date
        } : {
          completedOn: result.completed ? dayKey() : null
        };
        next = setWorkoutCompleted(plan, result.id, result.completed, changes);
      } else if (action.type === 'delete') {
        const result = await deleteWorkout(action.id);
        next = removeWorkout(plan, result.id);
      }
      setPlan(next);
      setStorageWarning(!savePlan(next));
      setNotice('Plan actualizado.');
    } catch {
      // No modificar el plan ni su persistencia si el servidor no confirma.
      setFailure({
        action,
        message: 'No pudimos guardar el cambio. Tu plan sigue intacto.'
      });
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return {
    plan,
    busy,
    failure,
    storageWarning,
    notice,
    add: (workout, date = dayKey()) => execute({
      type: 'add',
      id: workout.id,
      date
    }),
    toggle: id => {
      const item = plan.find(entry => entry.id === id);
      if (item) return execute({
        type: 'update',
        id,
        completed: !item.completed
      });
    },
    reschedule: (id, date) => {
      const item = plan.find(entry => entry.id === id);
      if (item) return execute({
        type: 'update',
        id,
        completed: item.completed,
        date
      });
    },
    remove: id => execute({
      type: 'delete',
      id
    }),
    retry: () => failure && execute(failure.action),
    dismiss: () => setFailure(null)
  };
}
