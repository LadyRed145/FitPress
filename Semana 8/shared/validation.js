import { isDay } from './dates.js';

// Los contratos remotos son estrictos; los registros locales antiguos pueden
// carecer de metadatos, pero nunca aportar valores corruptos a las estadísticas.
export const categories = ['Fuerza', 'Cardio', 'Flexibilidad', 'HIIT'];
export const levels = ['Principiante', 'Intermedio', 'Avanzado'];
const text = value => typeof value === 'string' && value.trim().length > 0;
const id = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/.test(value);
const positive = value => Number.isFinite(value) && value > 0;
const nonnegative = value => Number.isFinite(value) && value >= 0;
const photo = value => typeof value === 'string' && /^\/images\/[a-z0-9/_-]+\.webp$/i.test(value);
const strings = value => Array.isArray(value) && value.length > 0 && value.every(text) && new Set(value).size === value.length;
const optional = (value, check) => value === undefined || check(value);
export function validSummary(item) {
  return Boolean(item && id(item.id) && text(item.title) && positive(item.duration) && categories.includes(item.category) && levels.includes(item.level) && photo(item.image));
}
export function validCatalog(items) {
  return Array.isArray(items) && items.every(validSummary) && new Set(items.map(item => item.id)).size === items.length;
}
export function validDetail(item, expectedId) {
  return validSummary(item) && item.id === expectedId && nonnegative(item.calories) && text(item.description) && optional(item.detailImage, photo) && strings(item.benefits) && strings(item.muscles) && Array.isArray(item.exercises) && item.exercises.length > 0 && item.exercises.every(exercise => exercise && text(exercise.name) && text(exercise.reps)) && new Set(item.exercises.map(exercise => exercise.name)).size === item.exercises.length && text(item.nutritionTip?.title) && text(item.nutritionTip?.advice);
}
export function validRecord(item) {
  return Boolean(item && id(item.id) && text(item.title) && typeof item.completed === 'boolean' && optional(item.duration, positive) && optional(item.calories, nonnegative) && optional(item.category, text) && optional(item.level, text) && optional(item.image, photo) && optional(item.date, isDay) && optional(item.completedOn, value => value === null || item.completed && isDay(value)));
}
