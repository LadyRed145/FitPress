import { dayKey, isDay, shiftDay, weekDays, shortDay } from '../../shared/dates.js';
import { planResponse } from '../../shared/plan-contract.js';
import { workouts } from '../../shared/workouts.js';
import { readPlan, savePlan, addWorkout, setWorkoutCompleted, removeWorkout } from '../../src/lib/plan.js';
import { summarize, currentStreak, weeklyPlan, periodMetrics } from '../../src/lib/metrics.js';
const key = 'fitpress.plan.v1';
const record = {
  id: 'strength-total',
  title: 'Fuerza Total',
  completed: false,
  duration: 45,
  calories: 320,
  category: 'Fuerza',
  date: '2026-12-13'
};
describe('Fechas civiles locales', () => {
  test.each(['2026-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-1-01', '2026-12-00', '2026-12-32', null, 123, '2026-12-13T00:00:00Z'])('rechaza %p', value => expect(isDay(value)).toBe(false));
  test.each([['2026-12-31', 1, '2027-01-01'], ['2027-01-01', -1, '2026-12-31'], ['2028-02-28', 1, '2028-02-29'], ['2028-02-29', 1, '2028-03-01'], ['2026-09-05', 1, '2026-09-06']])('desplaza %s por %i día(s)', (date, amount, expected) => expect(shiftDay(date, amount)).toBe(expected));
  test('semana de lunes a domingo incluso entre años', () => {
    expect(weekDays('2027-01-01')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(dayKey(new Date(2026, 0, 2, 23, 59))).toBe('2026-01-02');
    expect(isDay('2028-02-29')).toBe(true);
    expect(shortDay('2026-12-13')).toMatch(/13/);
  });
});
describe('Plan persistente', () => {
  test.each(['{', 'null', '{}', '42', '"texto"'])('recupera almacenamiento inválido %s', raw => {
    localStorage.setItem(key, raw);
    expect(readPlan()).toEqual([]);
  });
  test('descarta duplicados y registros incompletos sin perder los válidos', () => {
    localStorage.setItem(key, JSON.stringify([null, {}, {
      id: 1,
      title: 'x',
      completed: false
    }, {
      id: 'bad',
      title: 1,
      completed: false
    }, {
      id: 'bad',
      title: 'x',
      completed: 0
    }, record, {
      ...record,
      title: 'duplicado'
    }, {
      ...record,
      id: 'old'
    }]));
    expect(readPlan()).toEqual([record, {
      ...record,
      id: 'old'
    }]);
  });
  test('registro, cambio, reversión y eliminación no mutan el plan original', () => {
    const initial = Object.freeze([]);
    const added = addWorkout(initial, {
      ...record,
      completed: true
    });
    expect(added).toEqual([record]);
    expect(initial).toEqual([]);
    expect(addWorkout(added, record)).toBe(added);
    const changed = setWorkoutCompleted(added, record.id, true);
    expect(changed[0].completed).toBe(true);
    expect(added[0].completed).toBe(false);
    expect(setWorkoutCompleted(changed, 'missing', false)).toEqual(changed);
    expect(savePlan(changed)).toBe(true);
    expect(readPlan()).toEqual(changed);
    expect(setWorkoutCompleted(changed, record.id, false)).toEqual(added);
    expect(removeWorkout(changed, record.id)).toEqual([]);
    expect(removeWorkout(changed, 'missing')).toEqual(changed);
  });
  test('lectura y escritura bloqueadas no provocan excepción', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Denied', 'SecurityError');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    expect(readPlan()).toEqual([]);
    expect(savePlan([record])).toBe(false);
  });
});
describe('Métricas con resultados conocidos', () => {
  const finished = {
    ...record,
    completed: true,
    completedOn: '2026-12-13'
  };
  const rows = [finished, {
    ...finished,
    id: 'b',
    completedOn: '2026-12-12',
    date: '2026-12-12',
    duration: 30,
    calories: 180,
    category: 'Cardio'
  }, {
    ...finished,
    id: 'c',
    completedOn: '2026-12-12',
    date: '2026-12-12',
    duration: 20,
    calories: 100,
    category: 'Antigua'
  }, {
    ...record,
    id: 'd'
  }, {
    ...finished,
    id: 'old',
    date: '2026-10-01',
    completedOn: '2026-10-01'
  }, {
    ...finished,
    id: 'future',
    date: '2026-12-14',
    completedOn: '2026-12-14'
  }, {
    id: 'legacy',
    completed: true
  }];
  test('plan vacío y metadatos antiguos no inventan actividad', () => {
    expect(summarize([])).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
      minutes: 0,
      calories: 0
    });
    expect(summarize([{
      completed: true,
      duration: '45',
      calories: NaN
    }])).toEqual({
      completed: 1,
      total: 1,
      percent: 100,
      minutes: 0,
      calories: 0
    });
  });
  test('período incluye ambos límites, excluye futuro y conserva categoría antigua', () => {
    const result = periodMetrics(rows, 7, '2026-12-13');
    expect(result).toMatchObject({
      completed: 3,
      minutes: 95,
      calories: 600,
      scheduled: 4,
      percent: 75
    });
    expect(result.counts.map(x => x.count)).toEqual([0, 0, 0, 0, 0, 2, 1]);
    expect(result.distribution).toEqual([{
      name: 'Fuerza',
      count: 1
    }, {
      name: 'Cardio',
      count: 1
    }, {
      name: 'Flexibilidad',
      count: 0
    }, {
      name: 'HIIT',
      count: 0
    }, {
      name: 'Otros',
      count: 1
    }]);
    expect(weeklyPlan(rows, '2026-12-13').map(x => x.id)).toEqual(['strength-total', 'b', 'c', 'd']);
    expect(periodMetrics(rows, 90, '2026-12-13').completed).toBe(4);
  });
  test('racha cuenta días distintos y permite descanso hasta hoy, no saltos', () => {
    expect(currentStreak(rows, '2026-12-13')).toBe(2);
    expect(currentStreak(rows.slice(1, 3), '2026-12-13')).toBe(1);
    expect(currentStreak([finished], '2026-12-15')).toBe(0);
    expect(currentStreak([{
      completed: false,
      completedOn: '2026-12-13'
    }], '2026-12-13')).toBe(0);
    expect(currentStreak([])).toBe(0);
    expect(weeklyPlan([])).toEqual([]);
    expect(periodMetrics([], 7).completed).toBe(0);
  });
});
describe('Contrato de escritura', () => {
  test.each(workouts.map(w => [w.id, w.title, w.duration, w.calories]))('registro canónico de %s', (id, title, duration, calories) => {
    expect(planResponse('POST', null, {
      id,
      date: '2026-12-13',
      title: 'alterado',
      calories: 0,
      completed: true
    })).toMatchObject({
      status: 201,
      body: {
        id,
        title,
        duration,
        calories,
        date: '2026-12-13',
        completed: false
      }
    });
  });
  test.each([['POST', null, null, 400], ['POST', null, {}, 400], ['POST', null, {
    id: 'missing'
  }, 404], ['POST', null, {
    id: record.id,
    date: '2026-02-30'
  }, 400], ['PATCH', '../../x', {
    completed: true
  }, 400], ['PATCH', null, {
    completed: true
  }, 400], ['PATCH', record.id, null, 400], ['PATCH', record.id, {
    completed: 'true'
  }, 400], ['PATCH', record.id, {
    completed: false,
    date: 'invalid'
  }, 400], ['PUT', record.id, {}, 405]])('rechaza %s %p %p', (method, id, body, status) => expect(planResponse(method, id, body).status).toBe(status));
  test('confirmaciones exactas y compatibilidad con registros antiguos', () => {
    expect(planResponse('PATCH', 'old', {
      completed: true
    })).toEqual({
      status: 200,
      body: {
        id: 'old',
        completed: true
      }
    });
    expect(planResponse('PATCH', 'old', {
      completed: false,
      date: '2026-12-14'
    })).toEqual({
      status: 200,
      body: {
        id: 'old',
        completed: false,
        date: '2026-12-14'
      }
    });
    expect(planResponse('DELETE', 'old')).toEqual({
      status: 200,
      body: {
        id: 'old'
      }
    });
    expect(planResponse('POST', null, {
      id: record.id
    }).body).not.toHaveProperty('date');
  });
});
test('agrupa múltiples sesiones por día y categoría sin mezclar las fechas', () => {
  const base = {
    completed: true,
    duration: 10,
    calories: 25,
    date: '2026-12-13',
    completedOn: '2026-12-13'
  };
  const items = Array.from({
    length: 12
  }, (_, i) => ({
    ...base,
    id: String(i),
    category: i < 6 ? 'Cardio' : i < 10 ? 'HIIT' : 'Antigua',
    completedOn: i < 8 ? '2026-12-13' : '2026-12-12'
  }));
  const result = periodMetrics(items, 90, '2026-12-13');
  expect(result).toMatchObject({
    completed: 12,
    minutes: 120,
    calories: 300,
    scheduled: 12,
    percent: 100
  });
  expect(result.counts.slice(-2)).toEqual([{
    date: '2026-12-12',
    count: 4
  }, {
    date: '2026-12-13',
    count: 8
  }]);
  expect(result.counts.slice(0, -2).every(row => row.count === 0)).toBe(true);
  expect(result.distribution).toEqual([{
    name: 'Fuerza',
    count: 0
  }, {
    name: 'Cardio',
    count: 6
  }, {
    name: 'Flexibilidad',
    count: 0
  }, {
    name: 'HIIT',
    count: 4
  }, {
    name: 'Otros',
    count: 2
  }]);
});
test('filtra registros locales corruptos sin eliminar una sesión válida o antigua', () => {
  const legacy = {
    id: 'legacy',
    title: 'Rutina antigua',
    completed: true
  };
  const corrupt = [{
    duration: -5
  }, {
    calories: -100
  }, {
    date: 'wrong'
  }, {
    category: {}
  }, {
    completedOn: '2026-02-30'
  }, {
    image: 'https://example.org/x.webp'
  }].map((patch, i) => ({
    ...record,
    id: `bad-${i}`,
    ...patch
  }));
  localStorage.setItem(key, JSON.stringify([record, legacy, ...corrupt]));
  expect(readPlan()).toEqual([record, legacy]);
});
