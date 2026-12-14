import { isDay } from './dates.js';
import { findWorkout } from './workouts.js';

// El plan pertenece al navegador. El mock valida las operaciones y devuelve
// confirmaciones canónicas, sin compartir estado entre usuarios o sesiones.
export function planRecord(workout) {
  const {
    id,
    title,
    duration,
    calories,
    category,
    level,
    image
  } = workout;
  return {
    id,
    title,
    duration,
    calories,
    category,
    level,
    image,
    completed: false
  };
}
export function planResponse(method, id, body) {
  if (method === 'POST') {
    if (!body || typeof body.id !== 'string') return {
      status: 400,
      body: {
        message: 'Identificador inválido.'
      }
    };
    const workout = findWorkout(body.id);
    if (!workout) return {
      status: 404,
      body: {
        message: 'Entrenamiento no disponible.'
      }
    };
    if (body.date !== undefined && !isDay(body.date)) return {
      status: 400,
      body: {
        message: 'Fecha inválida.'
      }
    };
    return {
      status: 201,
      body: {
        ...planRecord(workout),
        ...(body.date === undefined ? {} : {
          date: body.date
        })
      }
    };
  }
  // Se permiten identificadores de registros locales antiguos para editarlos o borrarlos.
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(id)) return {
    status: 400,
    body: {
      message: 'Identificador inválido.'
    }
  };
  if (method === 'PATCH') {
    if (typeof body?.completed !== 'boolean') return {
      status: 400,
      body: {
        message: 'Estado inválido.'
      }
    };
    if (body.date !== undefined && !isDay(body.date)) return {
      status: 400,
      body: {
        message: 'Fecha inválida.'
      }
    };
    return {
      status: 200,
      body: {
        id,
        completed: body.completed,
        ...(body.date === undefined ? {} : {
          date: body.date
        })
      }
    };
  }
  if (method === 'DELETE') return {
    status: 200,
    body: {
      id
    }
  };
  return {
    status: 405,
    body: {
      message: 'Operación no disponible.'
    }
  };
}
