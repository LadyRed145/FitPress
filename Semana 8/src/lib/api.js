import { validCatalog, validDetail, validSummary, validRecord } from '../../shared/validation.js';
import { workoutCache } from './queryCache.js';
import { isDay } from '../../shared/dates.js';
const DETAIL_QUERY = `query WorkoutDetail($id: ID!) { workout(id: $id) { id title duration category calories level image detailImage description benefits muscles nutritionTip { title advice } exercises { name reps } } }`;
const jsonOptions = (method, body) => ({
  method,
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(body)
});
async function request(path, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(path, {
      ...options,
      signal: controller.signal
    });
    if (!response.ok) throw new Error('El servidor rechazó la solicitud. Puedes reintentar.');
    return await response.json();
  } catch (error) {
    if (controller.signal.aborted) throw new Error('La solicitud tardó demasiado. Puedes reintentar.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
// Las pruebas HTTP pueden solicitar datos sin caché; la interfaz opta por reutilizarlos.
export function loadCatalog({
  cache = false,
  force = false
} = {}) {
  const load = async () => {
    const data = await request('/api/workouts');
    if (!validCatalog(data)) throw new Error('Catálogo inválido.');
    return data;
  };
  return cache ? workoutCache.read('catalog', load, {
    force
  }) : load();
}
export function loadDetail(id, {
  cache = false,
  force = false
} = {}) {
  const load = async () => {
    const result = await request('/graphql', jsonOptions('POST', {
      operationName: 'WorkoutDetail',
      query: DETAIL_QUERY,
      variables: {
        id
      }
    }));
    const item = result?.data?.workout;
    if (result?.errors?.length || !validDetail(item, id)) throw new Error('Entrenamiento no disponible.');
    return item;
  };
  return cache ? workoutCache.read(`detail:${id}`, load, {
    force
  }) : load();
}
export async function registerWorkout(id, date) {
  const item = await request('/api/plan', jsonOptions('POST', {
    id,
    date
  }));
  if (!validSummary(item) || item.id !== id || !validRecord(item) || !Number.isFinite(item.calories) || item.completed !== false || date !== undefined && item.date !== date) throw new Error('Registro no confirmado.');
  return item;
}
export async function updateWorkout(id, completed, date) {
  const result = await request(`/api/plan/${encodeURIComponent(id)}`, jsonOptions('PATCH', {
    completed,
    date
  }));
  if (result?.id !== id || result.completed !== completed || result.date !== undefined && !isDay(result.date) || date !== undefined && result.date !== date) throw new Error('Cambio no confirmado.');
  return result;
}
export async function deleteWorkout(id) {
  const result = await request(`/api/plan/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  if (result?.id !== id) throw new Error('Eliminación no confirmada.');
  return result;
}
