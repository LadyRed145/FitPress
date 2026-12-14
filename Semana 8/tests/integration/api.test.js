import '../support/msw/lifecycle.js';
import { http, graphql, HttpResponse } from 'msw';
import { server } from '../support/msw/server.js';
import { workouts, catalog } from '../../shared/workouts.js';
import { loadCatalog, loadDetail, registerWorkout, updateWorkout, deleteWorkout } from '../../src/lib/api.js';
const id = 'strength-total';
const date = '2026-12-13';
const detail = workouts.find(item => item.id === id);
test('catálogo real del mock y parámetros GraphQL transmitidos', async () => {
  expect(await loadCatalog()).toEqual(catalog);
  let variables;
  server.use(graphql.query('WorkoutDetail', request => {
    variables = request.variables;
    return HttpResponse.json({
      data: {
        workout: detail
      }
    });
  }));
  expect(await loadDetail(id)).toEqual(detail);
  expect(variables).toEqual({
    id
  });
});
test.each([null, {}, [null], [{
  ...catalog[0],
  duration: 0
}], [{
  ...catalog[0],
  id: 5
}], [{
  ...catalog[0],
  title: null
}], [{
  ...catalog[0],
  category: null
}], [{
  ...catalog[0],
  level: null
}], [{
  ...catalog[0],
  image: null
}]])('rechaza catálogo malformado %p', async body => {
  server.use(http.get('*/api/workouts', () => HttpResponse.json(body)));
  await expect(loadCatalog()).rejects.toThrow('Catálogo inválido');
});
test.each([null, {
  ...detail,
  id: 'otro'
}, {
  ...detail,
  calories: null
}, {
  ...detail,
  description: 5
}, {
  ...detail,
  exercises: null
}, {
  ...detail,
  exercises: [null]
}, {
  ...detail,
  exercises: [{
    name: 1,
    reps: '2'
  }]
}, {
  ...detail,
  exercises: [{
    name: 'x',
    reps: 3
  }]
}, {
  ...detail,
  benefits: null
}, {
  ...detail,
  muscles: null
}, {
  ...detail,
  nutritionTip: null
}, {
  ...detail,
  nutritionTip: {
    title: ' ',
    advice: 'x'
  }
}, {
  ...detail,
  nutritionTip: {
    title: 'x',
    advice: null
  }
}, {
  ...detail,
  nutritionTip: {
    title: 'x',
    advice: ' '
  }
}])('rechaza detalle inválido %#', async workout => {
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({
    data: {
      workout
    }
  })));
  await expect(loadDetail(id)).rejects.toThrow('Entrenamiento no disponible');
});
test('rechaza errores GraphQL incluso con datos presentes', async () => {
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({
    data: {
      workout: detail
    },
    errors: [{
      message: 'fallo'
    }]
  })));
  await expect(loadDetail(id)).rejects.toThrow('Entrenamiento no disponible');
});
test('rechazo HTTP, JSON corrupto y desconexión se propagan', async () => {
  server.use(http.get('*/api/workouts', () => new HttpResponse(null, {
    status: 503
  }), {
    once: true
  }));
  await expect(loadCatalog()).rejects.toThrow('servidor rechazó');
  server.use(http.get('*/api/workouts', () => new HttpResponse('{', {
    headers: {
      'Content-Type': 'application/json'
    }
  }), {
    once: true
  }));
  await expect(loadCatalog()).rejects.toThrow();
  server.use(http.get('*/api/workouts', () => HttpResponse.error(), {
    once: true
  }));
  await expect(loadCatalog()).rejects.toThrow();
  expect(await loadCatalog()).toEqual(catalog);
});
test('timeout cancela fetch mediante AbortSignal', async () => {
  jest.useFakeTimers();
  try {
    jest.spyOn(globalThis, 'fetch').mockImplementation((_path, {
      signal
    }) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {
      once: true
    })));
    const check = expect(loadCatalog()).rejects.toThrow('tardó demasiado');
    await jest.advanceTimersByTimeAsync(10000);
    await check;
    expect(jest.getTimerCount()).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});
test('escrituras REST confirman el cuerpo y el identificador', async () => {
  let body;
  server.use(http.post('*/api/plan', async ({
    request
  }) => {
    body = await request.json();
    return HttpResponse.json({
      ...catalog[0],
      calories: 320,
      completed: false,
      date
    }, {
      status: 201
    });
  }));
  expect(await registerWorkout(id, date)).toMatchObject({
    id,
    date,
    completed: false
  });
  expect(body).toEqual({
    id,
    date
  });
  expect(await updateWorkout(id, true, date)).toEqual({
    id,
    completed: true,
    date
  });
  expect(await deleteWorkout(id)).toEqual({
    id
  });
});
test.each([null, {
  ...catalog[0],
  id: 'wrong',
  calories: 320,
  completed: false,
  date
}, {
  ...catalog[0],
  calories: null,
  completed: false,
  date
}, {
  ...catalog[0],
  calories: 320,
  completed: true,
  date
}, {
  ...catalog[0],
  calories: 320,
  completed: false,
  date: '2026-12-14'
}])('no acepta confirmación POST inválida %#', async body => {
  server.use(http.post('*/api/plan', () => HttpResponse.json(body)));
  await expect(registerWorkout(id, date)).rejects.toThrow('Registro no confirmado');
});
test.each([null, {
  id: 'wrong',
  completed: true,
  date
}, {
  id,
  completed: false,
  date
}, {
  id,
  completed: true,
  date: '2026-12-14'
}])('no acepta confirmación PATCH inválida %#', async body => {
  server.use(http.patch('*/api/plan/:id', () => HttpResponse.json(body)));
  await expect(updateWorkout(id, true, date)).rejects.toThrow('Cambio no confirmado');
});
test('no acepta confirmación DELETE de otro registro', async () => {
  server.use(http.delete('*/api/plan/:id', () => HttpResponse.json({
    id: 'wrong'
  })));
  await expect(deleteWorkout(id)).rejects.toThrow('Eliminación no confirmada');
});
test.each([[catalog[0], catalog[0]], [{
  ...catalog[0],
  title: ' '
}], [{
  ...catalog[0],
  category: 'fake'
}], [{
  ...catalog[0],
  image: 'https://example.org/x.webp'
}]])('rechaza catálogo inconsistente %#', async body => {
  server.use(http.get('*/api/workouts', () => HttpResponse.json(body)));
  await expect(loadCatalog()).rejects.toThrow('Catálogo inválido');
});
test.each([{
  calories: -100
}, {
  benefits: [{}]
}, {
  muscles: ['']
}, {
  exercises: []
}, {
  exercises: [detail.exercises[0], detail.exercises[0]]
}, {
  detailImage: 'javascript:alert(1)'
}])('rechaza detalle con metadatos corruptos %#', async changes => {
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({
    data: {
      workout: {
        ...detail,
        ...changes
      }
    }
  })));
  await expect(loadDetail(id)).rejects.toThrow('Entrenamiento no disponible');
});
test('lecturas cacheadas usan HTTP una vez, aíslan detalles y recuperan tras error', async () => {
  let count = 0;
  let details = 0;
  server.use(http.get('*/api/workouts', () => {
    count++;
    return HttpResponse.json(catalog);
  }));
  server.use(graphql.query('WorkoutDetail', ({
    variables
  }) => {
    details++;
    return HttpResponse.json({
      data: {
        workout: workouts.find(w => w.id === variables.id)
      }
    });
  }));
  const options = {
    cache: true
  };
  expect(await Promise.all([loadCatalog(options), loadCatalog(options)])).toEqual([catalog, catalog]);
  expect(await loadCatalog(options)).toEqual(catalog);
  expect(count).toBe(1);
  await loadDetail(id, options);
  await loadDetail(id, options);
  await loadDetail('hiit-express', options);
  expect(details).toBe(2);
  server.use(http.get('*/api/workouts', () => HttpResponse.json([catalog[0], catalog[0]]), {
    once: true
  }));
  await expect(loadCatalog({
    ...options,
    force: true
  })).rejects.toThrow('Catálogo inválido');
  expect(await loadCatalog(options)).toEqual(catalog);
  expect(count).toBe(2);
});
test('rechaza confirmaciones con calorías negativas o fechas inválidas', async () => {
  server.use(http.post('*/api/plan', () => HttpResponse.json({
    ...catalog[0],
    calories: -1,
    completed: false,
    date
  })));
  await expect(registerWorkout(id, date)).rejects.toThrow('Registro no confirmado');
  server.use(http.patch('*/api/plan/:id', () => HttpResponse.json({
    id,
    completed: true,
    date: 'wrong'
  })));
  await expect(updateWorkout(id, true)).rejects.toThrow('Cambio no confirmado');
});
