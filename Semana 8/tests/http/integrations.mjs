/** Pruebas de contratos HTTP reales sin instalar dependencias adicionales. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access } from 'node:fs/promises';
import { catalog, workouts } from '../../shared/workouts.js';
import { planResponse } from '../../shared/plan-contract.js';
import { readPlan, savePlan, addWorkout, setWorkoutCompleted, removeWorkout } from '../../src/lib/plan.js';
let checks = 0;
function check(label, callback) {
  return Promise.resolve().then(callback).then(() => {
    checks++;
    console.log(`OK ${label}`);
  });
}
const child = spawn(process.execPath, ['server/mock-api.mjs'], {
  env: {
    ...process.env,
    FITPRESS_MOCK_PORT: '0'
  },
  stdio: ['ignore', 'pipe', 'inherit']
});
const originalFetch = globalThis.fetch;
const originalWindow = globalThis.window;
try {
  const address = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('No inició el mock')), 5000);
    child.stdout.on('data', chunk => {
      const match = /http:\/\/127\.0\.0\.1:\d+/.exec(String(chunk));
      if (match) {
        clearTimeout(timeout);
        resolve(match[0]);
      }
    });
    child.once('error', error => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once('exit', code => {
      clearTimeout(timeout);
      reject(new Error(`El mock terminó: ${code}`));
    });
  });
  const request = (path, method = 'GET', body) => originalFetch(address + path, {
    method,
    ...(body === undefined ? {} : {
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })
  });
  globalThis.fetch = (input, options) => originalFetch(typeof input === 'string' && input.startsWith('/') ? address + input : input, options);
  const {
    loadCatalog,
    loadDetail,
    registerWorkout,
    updateWorkout,
    deleteWorkout
  } = await import('../../src/lib/api.js');
  await check('12 entrenamientos y 3 por categoría', async () => {
    const result = await loadCatalog();
    assert.equal(result.length, 12);
    assert.equal(new Set(result.map(item => item.id)).size, 12);
    for (const category of ['Fuerza', 'Cardio', 'Flexibilidad', 'HIIT']) assert.equal(result.filter(item => item.category === category).length, 3);
    assert.deepEqual(result, catalog);
  });
  for (const workout of workouts) await check(`Detalle GraphQL y fotografía: ${workout.title}`, async () => {
    const result = await loadDetail(workout.id);
    assert.deepEqual(result, workout);
    assert.ok(result.exercises.length > 0);
    assert.ok(result.calories > 0);
    assert.ok(result.nutritionTip.title.trim());
    assert.ok(result.nutritionTip.advice.trim());
    await access(new URL(`../../public${result.image}`, import.meta.url));
    await access(new URL(`../../public${result.detailImage}`, import.meta.url));
  });
  await check('GraphQL: ID inexistente', () => assert.rejects(loadDetail('no-existe')));
  await check('POST: registro canónico', async () => {
    const result = await registerWorkout('strength-total');
    assert.deepEqual(result, planResponse('POST', null, {
      id: 'strength-total'
    }).body);
    assert.equal(result.completed, false);
  });
  await check('POST: identificador inexistente', async () => {
    assert.equal((await request('/api/plan', 'POST', {
      id: 'no-existe'
    })).status, 404);
  });
  await check('POST: cuerpo inválido', async () => {
    assert.equal((await request('/api/plan', 'POST', {})).status, 400);
  });
  await check('PATCH: completar y revertir', async () => {
    for (const completed of [true, false]) assert.deepEqual(await updateWorkout('strength-total', completed), {
      id: 'strength-total',
      completed
    });
  });
  await check('PATCH: rechaza estado inválido', async () => {
    assert.equal((await request('/api/plan/strength-total', 'PATCH', {
      completed: 'true'
    })).status, 400);
  });
  await check('DELETE: confirmación y registro previo', async () => {
    assert.deepEqual(await deleteWorkout('strength-total'), {
      id: 'strength-total'
    });
    assert.deepEqual(await deleteWorkout('cardio'), {
      id: 'cardio'
    });
  });
  await check('Solicitud JSON incorrecta', async () => {
    assert.equal((await originalFetch(address + '/api/plan', {
      method: 'POST',
      body: '{'
    })).status, 400);
  });
  await check('Persistencia, duplicados, reversión y borrado', async () => {
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: key => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value)
      }
    };
    const item = await registerWorkout('strength-total');
    const plan = addWorkout([], item);
    assert.equal(addWorkout(plan, item), plan);
    assert.equal(savePlan(plan), true);
    assert.deepEqual(readPlan(), plan);
    const completed = setWorkoutCompleted(readPlan(), item.id, true);
    assert.equal(savePlan(completed), true);
    assert.equal(readPlan()[0].completed, true);
    assert.deepEqual(removeWorkout(readPlan(), item.id), []);
    store.set('fitpress.plan.v1', JSON.stringify([item, item, null]));
    assert.equal(readPlan().length, 1);
  });
  await check('POST con fecha y rechazo de fecha inválida', async () => {
    assert.equal((await registerWorkout('strength-total', '2026-12-13')).date, '2026-12-13');
    assert.equal((await request('/api/plan', 'POST', {
      id: 'strength-total',
      date: '2026-02-30'
    })).status, 400);
  });
  await check('PATCH: reprogramación confirmada y fecha inválida', async () => {
    assert.deepEqual(await updateWorkout('strength-total', false, '2026-12-14'), {
      id: 'strength-total',
      completed: false,
      date: '2026-12-14'
    });
    assert.equal((await request('/api/plan/strength-total', 'PATCH', {
      completed: false,
      date: '2026-13-01'
    })).status, 400);
  });
  await check('Calendario semanal y transición de año', async () => {
    const {
      weekDays,
      shiftDay,
      isDay
    } = await import('../../shared/dates.js');
    assert.deepEqual(weekDays('2026-12-13'), ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
    assert.ok(isDay('2028-02-29'));
    assert.equal(isDay('2026-02-29'), false);
  });
  await check('Métricas reales, período, racha y registros sin fecha', async () => {
    const {
      summarize,
      periodMetrics,
      currentStreak,
      weeklyPlan
    } = await import('../../src/lib/metrics.js');
    const rows = [{
      date: '2026-12-13',
      completedOn: '2026-12-13',
      completed: true,
      duration: 45,
      calories: 320,
      category: 'Fuerza'
    }, {
      date: '2026-12-12',
      completedOn: '2026-12-12',
      completed: true,
      duration: 30,
      calories: 180,
      category: 'Cardio'
    }, {
      date: '2026-12-13',
      completed: false
    }, {
      completed: true,
      duration: 20,
      calories: 100
    }];
    assert.equal(summarize([]).minutes, 0);
    assert.equal(currentStreak(rows, '2026-12-13'), 2);
    assert.equal(weeklyPlan(rows, '2026-12-13').length, 3);
    const result = periodMetrics(rows, 7, '2026-12-13');
    assert.equal(result.completed, 2);
    assert.equal(result.minutes, 75);
    assert.equal(result.calories, 500);
    assert.equal(result.percent, 67);
    assert.equal(result.counts[6].count, 1);
    assert.equal(periodMetrics(rows, 7, '2027-01-01').completed, 0);
  });
  await check('12 consejos nutricionales específicos', () => {
    assert.equal(new Set(workouts.map(item => item.nutritionTip.title)).size, 12);
    assert.equal(new Set(workouts.map(item => item.nutritionTip.advice)).size, 12);
  });
  console.log(`\n${checks} comprobaciones aprobadas.`);
} finally {
  globalThis.fetch = originalFetch;
  if (originalWindow === undefined) delete globalThis.window;else globalThis.window = originalWindow;
  if (child.exitCode === null && child.signalCode === null) {
    child.kill('SIGTERM');
    await once(child, 'exit');
  }
}
