import { validRecord } from '../../shared/validation.js';
import { readLocal, writeLocal } from './storage.js';
const KEY = 'fitpress.plan.v1';
export function readPlan() {
  return readLocal(KEY, raw => {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value.filter(item => {
      if (!validRecord(item) || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, () => []);
}
export function savePlan(plan) {
  return writeLocal(KEY, plan);
}
export function addWorkout(plan, workout) {
  return plan.some(item => item.id === workout.id) ? plan : [...plan, {
    ...workout,
    completed: false
  }];
}
export function setWorkoutCompleted(plan, id, completed, changes = {}) {
  return plan.map(item => item.id === id ? {
    ...item,
    completed,
    ...changes
  } : item);
}
export function removeWorkout(plan, id) {
  return plan.filter(item => item.id !== id);
}
