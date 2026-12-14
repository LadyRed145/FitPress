import { dayKey, isDay, shiftDay, weekDays } from '../../shared/dates.js';
import { categories } from '../../shared/validation.js';
export { categories };
export function summarize(plan) {
  let completed = 0,
    minutes = 0,
    calories = 0;
  for (const item of plan) {
    if (!item.completed) continue;
    completed += 1;
    minutes += Number.isFinite(item.duration) ? item.duration : 0;
    calories += Number.isFinite(item.calories) ? item.calories : 0;
  }
  return {
    completed,
    total: plan.length,
    percent: plan.length ? Math.round(completed / plan.length * 100) : 0,
    minutes,
    calories
  };
}
export function currentStreak(plan, today = dayKey()) {
  const days = new Set(plan.filter(item => item.completed && isDay(item.completedOn)).map(item => item.completedOn));
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}
export function weeklyPlan(plan, today = dayKey()) {
  const days = weekDays(today);
  return plan.filter(item => days.includes(item.date));
}
export function periodMetrics(plan, days, today = dayKey()) {
  const start = shiftDay(today, 1 - days);
  const scheduled = plan.filter(item => isDay(item.date) && item.date >= start && item.date <= today);
  const finished = plan.filter(item => item.completed && isDay(item.completedOn) && item.completedOn >= start && item.completedOn <= today);
  const totals = summarize(finished);
  // Indexar una sola vez: evita recorrer todas las sesiones por cada día y categoría.
  const byDay = new Map();
  const byCategory = new Map(categories.map(name => [name, 0]));
  for (const item of finished) {
    byDay.set(item.completedOn, (byDay.get(item.completedOn) ?? 0) + 1);
    const name = categories.includes(item.category) ? item.category : 'Otros';
    byCategory.set(name, (byCategory.get(name) ?? 0) + 1);
  }
  const counts = Array.from({
    length: days
  }, (_, i) => {
    const date = shiftDay(start, i);
    return {
      date,
      count: byDay.get(date) ?? 0
    };
  });
  const distribution = Array.from(byCategory, ([name, count]) => ({
    name,
    count
  }));
  return {
    ...totals,
    percent: summarize(scheduled).percent,
    scheduled: scheduled.length,
    counts,
    distribution
  };
}

/** Selecciona la primera rutina pendiente más próxima, sin ordenar el plan. */
export function nextWorkout(plan, today = dayKey()) {
  let next;
  for (const item of plan) {
    if (!item.completed && (!next || (item.date || today) < (next.date || today))) next = item;
  }
  return next;
}
