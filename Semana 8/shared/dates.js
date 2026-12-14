// Fechas de calendario locales: no convertir YYYY-MM-DD a medianoche UTC.
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) && dayKey(date) === value;
}
export function shiftDay(value, offset) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + offset);
  return dayKey(date);
}
export function weekDays(value) {
  const date = new Date(`${value}T12:00:00`);
  const monday = shiftDay(value, -((date.getDay() + 6) % 7));
  return Array.from({
    length: 7
  }, (_, index) => shiftDay(monday, index));
}
export function shortDay(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short'
  });
}
export function longDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', {
    dateStyle: 'full'
  });
}
export function formatDays(count) {
  return `${count} ${count === 1 ? 'día' : 'días'}`;
}
