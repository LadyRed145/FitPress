// HTTP real por loopback: sin sustituir fetch por una respuesta falsa.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { loadCatalog, loadDetail, registerWorkout, updateWorkout, deleteWorkout } from '../../src/lib/api.js';
import { workouts, catalog } from '../../shared/workouts.js';
import { summarize, periodMetrics, currentStreak } from '../../src/lib/metrics.js';
import { dayKey, isDay, shiftDay, weekDays } from '../../shared/dates.js';
import { addWorkout, readPlan, savePlan, removeWorkout, setWorkoutCompleted } from '../../src/lib/plan.js';
const id = 'strength-total';
const date = '2026-12-13';
const detail = workouts.find(w => w.id === id);
const nativeFetch = globalThis.fetch;
let child, actual, fault, base, reply, captured;
const key = 'fitpress.plan.v1';
const savedWindow = globalThis.window;
async function stopMock() {
  if (child && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, 'exit');
    child.kill('SIGTERM');
    await exited;
  }
}
before(async () => {
  child = spawn(process.execPath, ['server/mock-api.mjs'], {
    env: {
      ...process.env,
      FITPRESS_MOCK_PORT: '0'
    },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  actual = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('No inició el mock HTTP')), 5000);
    child.stdout.on('data', chunk => {
      const address = /http:\/\/127\.0\.0\.1:\d+/.exec(String(chunk));
      if (address) {
        clearTimeout(timer);
        resolve(address[0]);
      }
    });
    child.once('error', error => {
      clearTimeout(timer);
      reject(error);
    });
    child.once('exit', code => {
      clearTimeout(timer);
      reject(new Error(`Mock finalizó: ${code}`));
    });
  });
  fault = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    captured = {
      method: req.method,
      url: req.url,
      body: body ? JSON.parse(body) : null
    };
    if (reply.disconnect) {
      res.destroy();
      return;
    }
    if (reply.stall) return; // Socket HTTP abierto hasta que el cliente cancele.
    res.writeHead(reply.status ?? 200, {
      'Content-Type': 'application/json'
    });
    res.end(reply.raw ?? JSON.stringify(reply.body));
  });
  fault.listen(0, '127.0.0.1');
  await once(fault, 'listening');
  base = actual;
  globalThis.fetch = (input, options) => nativeFetch(typeof input === 'string' && input.startsWith('/') ? base + input : input, options);
});
after(async () => {
  globalThis.fetch = nativeFetch;
  if (savedWindow === undefined) delete globalThis.window;else globalThis.window = savedWindow;
  if (fault) {
    fault.closeAllConnections();
    await new Promise(resolve => fault.close(resolve));
  }
  await stopMock();
});
function useFault(response) {
  reply = response;
  base = `http://127.0.0.1:${fault.address().port}`;
}
function useActual() {
  base = actual;
}
function raw(path, method = 'GET', body) {
  return nativeFetch(actual + path, {
    method,
    ...(body === undefined ? {} : {
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })
  });
}
test('REST catálogo: 12 ids únicos, 3 por categoría y valores de referencia', async () => {
  useActual();
  const data = await loadCatalog();
  assert.equal(data.length, 12);
  assert.equal(new Set(data.map(w => w.id)).size, 12);
  for (const category of ['Fuerza', 'Cardio', 'Flexibilidad', 'HIIT']) assert.equal(data.filter(w => w.category === category).length, 3);
  assert.deepEqual(data.find(w => w.id === id), {
    id,
    title: 'Fuerza Total',
    duration: 45,
    category: 'Fuerza',
    level: 'Intermedio',
    image: '/images/workouts/strength.webp'
  });
});
const exerciseCounts = [4, 4, 4, 4, 5, 5, 3, 4, 4, 4, 5, 5];
for (const [index, workout] of workouts.entries()) test(`GraphQL HTTP: ${workout.title}`, async () => {
  useActual();
  const data = await loadDetail(workout.id);
  assert.equal(data.id, workout.id);
  assert.equal(data.title, workout.title);
  assert.equal(data.exercises.length, exerciseCounts[index]);
  assert.ok(data.exercises.length > 0);
  assert.deepEqual(data.exercises, workout.exercises);
  assert.ok(data.nutritionTip.advice.length > 20);
  assert.equal(data.duration, workout.duration);
});
test('GraphQL rechaza operación desconocida y registro inexistente', async () => {
  useActual();
  assert.equal((await raw('/graphql', 'POST', {
    operationName: 'Otra'
  })).status, 400);
  await assert.rejects(loadDetail('missing'), /no disponible/);
});
test('HTTP valida identificadores, fechas, tamaños y métodos', async () => {
  useActual();
  assert.equal((await raw('/api/plan', 'POST', {
    id: 'missing'
  })).status, 404);
  assert.equal((await raw('/api/plan', 'POST', {
    id,
    date: '2026-02-29'
  })).status, 400);
  assert.equal((await raw('/api/plan/bad%2Fid', 'PATCH', {
    completed: true
  })).status, 400);
  assert.equal((await raw('/api/plan/' + id, 'PATCH', {
    completed: 'true'
  })).status, 400);
  assert.equal((await raw('/api/plan', 'POST', {
    id: 'x'.repeat(18000)
  })).status, 413);
  assert.equal((await raw('/api/plan', 'GET')).status, 404);
  assert.equal((await nativeFetch(actual + '/graphql', {
    method: 'POST',
    body: '{'
  })).status, 400);
});
test('el cliente no inventa datos ante HTTP 503 ni JSON corrupto ni desconexión', async () => {
  useFault({
    status: 503,
    body: {
      message: 'Unavailable'
    }
  });
  await assert.rejects(loadCatalog(), /servidor rechazó/);
  useFault({
    raw: '{'
  });
  await assert.rejects(loadCatalog(), SyntaxError);
  useFault({
    disconnect: true
  });
  await assert.rejects(loadCatalog());
  useActual();
  assert.equal((await loadCatalog()).length, 12);
});
for (const body of [null, {}, [null], [{
  ...catalog[0],
  duration: 0
}], [{
  ...catalog[0],
  image: null
}]]) test(`REST rechaza catálogo inválido ${JSON.stringify(body).slice(0, 70)}`, async () => {
  useFault({
    body
  });
  await assert.rejects(loadCatalog(), /Catálogo inválido/);
});
for (const [label, body] of [['error con datos', {
  errors: [{
    message: 'fallo'
  }],
  data: {
    workout: detail
  }
}], ['ID cruzado', {
  data: {
    workout: {
      ...detail,
      id: 'other'
    }
  }
}], ['nutrición vacía', {
  data: {
    workout: {
      ...detail,
      nutritionTip: {
        title: 'x',
        advice: ' '
      }
    }
  }
}], ['ejercicios malformados', {
  data: {
    workout: {
      ...detail,
      exercises: [null]
    }
  }
}]]) test(`GraphQL rechaza ${label}`, async () => {
  useFault({
    body
  });
  await assert.rejects(loadDetail(id), /no disponible/);
  assert.equal(captured.method, 'POST');
  assert.equal(captured.url, '/graphql');
  assert.equal(captured.body.operationName, 'WorkoutDetail');
  assert.deepEqual(captured.body.variables, {
    id
  });
});
test('escrituras HTTP: confirmación canónica, fechas, reversión y borrado', async () => {
  useActual();
  const item = await registerWorkout(id, date);
  assert.equal(item.title, 'Fuerza Total');
  assert.equal(item.calories, 320);
  assert.equal(item.completed, false);
  assert.equal(item.date, date);
  assert.deepEqual(await updateWorkout(id, true), {
    id,
    completed: true
  });
  assert.deepEqual(await updateWorkout(id, false, '2027-01-01'), {
    id,
    completed: false,
    date: '2027-01-01'
  });
  assert.deepEqual(await deleteWorkout(id), {
    id
  });
  const response = await raw('/api/plan', 'POST', {
    id,
    calories: 999999,
    completed: true,
    title: 'fake'
  });
  const canonical = await response.json();
  assert.equal(response.status, 201);
  assert.equal(canonical.calories, 320);
  assert.equal(canonical.completed, false);
  assert.equal(canonical.title, 'Fuerza Total');
});
test('confirmaciones HTTP falsificadas no son aceptadas por los servicios', async () => {
  useFault({
    body: {
      ...catalog[0],
      calories: 320,
      completed: false,
      date: '2026-12-14'
    }
  });
  await assert.rejects(registerWorkout(id, date), /Registro no confirmado/);
  assert.deepEqual(captured.body, {
    id,
    date
  });
  useFault({
    body: {
      id,
      completed: false
    }
  });
  await assert.rejects(updateWorkout(id, true), /Cambio no confirmado/);
  assert.deepEqual(captured.body, {
    completed: true
  });
  useFault({
    body: {
      id: 'other'
    }
  });
  await assert.rejects(deleteWorkout(id), /Eliminación no confirmada/);
  assert.equal(captured.method, 'DELETE');
});
test('persistencia: datos corruptos, cuota agotada, duplicados y reversión', async () => {
  useActual();
  const item = await registerWorkout(id, date);
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v)
    }
  };
  try {
    store.set(key, '{');
    assert.deepEqual(readPlan(), []);
    const initial = addWorkout([], item);
    assert.equal(addWorkout(initial, item), initial);
    assert.ok(savePlan(initial));
    assert.deepEqual(readPlan(), initial);
    const completed = setWorkoutCompleted(readPlan(), id, true);
    assert.equal(initial[0].completed, false);
    assert.ok(savePlan(completed));
    assert.equal(readPlan()[0].completed, true);
    store.set(key, JSON.stringify([completed[0], completed[0], null, {
      id: 'bad'
    }]));
    assert.deepEqual(readPlan(), completed);
    globalThis.window.localStorage.setItem = () => {
      throw Error('quota');
    };
    assert.equal(savePlan([]), false);
    assert.deepEqual(readPlan(), completed);
    assert.deepEqual(removeWorkout(setWorkoutCompleted(completed, id, false), id), []);
  } finally {
    if (savedWindow === undefined) delete globalThis.window;else globalThis.window = savedWindow;
  }
});
test('métricas verifican cantidades independientes del catálogo', () => {
  const rows = [{
    date,
    completedOn: date,
    completed: true,
    duration: 45,
    calories: 320,
    category: 'Fuerza'
  }, {
    date: '2026-12-12',
    completedOn: '2026-12-12',
    completed: true,
    duration: 30,
    calories: 410,
    category: 'HIIT'
  }, {
    date,
    completed: false
  }, {
    date: '2026-12-14',
    completedOn: '2026-12-14',
    completed: true,
    duration: 30,
    calories: 100,
    category: 'Cardio'
  }, {
    completed: true
  }];
  const result = periodMetrics(rows, 7, date);
  assert.equal(result.minutes, 75);
  assert.equal(result.calories, 730);
  assert.equal(result.percent, 67);
  assert.equal(result.completed, 2);
  assert.equal(result.scheduled, 3);
  assert.deepEqual(result.counts.map(x => x.count), [0, 0, 0, 0, 0, 1, 1]);
  assert.equal(currentStreak(rows, date), 2);
  assert.equal(summarize([]).minutes, 0);
});
test('fechas civiles respetan año bisiesto, fin de año y lunes inicial', () => {
  assert.equal(isDay('2026-02-29'), false);
  assert.equal(isDay('2028-02-29'), true);
  assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
  assert.equal(dayKey(new Date(2026, 11, 13, 23, 59)), date);
  assert.deepEqual(weekDays('2027-01-01'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
});
test('timeout real: socket sin respuesta se cancela a los diez segundos', {
  timeout: 15000
}, async () => {
  useFault({
    stall: true
  });
  const started = performance.now();
  await assert.rejects(loadCatalog(), /tardó demasiado/);
  assert.ok(performance.now() - started >= 9900);
  useActual();
  assert.equal((await loadCatalog()).length, 12);
});
