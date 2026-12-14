import '../support/msw/lifecycle.js';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../support/msw/server.js';
import { usePlan } from '../../src/hooks/usePlan.js';
import { useResourceState } from '../../src/hooks/useResourceState.js';
import { dayKey } from '../../shared/dates.js';
import { planResponse } from '../../shared/plan-contract.js';
const id = 'strength-total';
const date = '2026-12-13';
const key = 'fitpress.plan.v1';
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return {
    promise,
    resolve,
    reject
  };
};
const stored = () => JSON.parse(localStorage.getItem(key));
const seed = () => {
  const row = planResponse('POST', null, {
    id,
    date
  }).body;
  localStorage.setItem(key, JSON.stringify([row]));
  return row;
};
test('serializa peticiones simultáneas y no persiste antes de la respuesta', async () => {
  const release = deferred();
  let requests = 0;
  server.use(http.post('*/api/plan', async ({
    request
  }) => {
    requests++;
    const body = await request.json();
    await release.promise;
    return HttpResponse.json(planResponse('POST', null, body).body, {
      status: 201
    });
  }));
  const {
    result
  } = renderHook(() => usePlan());
  let first;
  act(() => {
    first = result.current.add({
      id
    }, date);
  });
  try {
    await waitFor(() => expect(requests).toBe(1));
    expect(result.current.busy).toBe(true);
    expect(result.current.plan).toEqual([]);
    expect(stored()).toBeNull();
    await act(async () => {
      await result.current.add({
        id: 'hiit-express'
      }, date);
    });
    expect(requests).toBe(1);
  } finally {
    await act(async () => {
      release.resolve();
      await first;
    });
  }
  expect(result.current.busy).toBe(false);
  expect(stored()).toEqual(result.current.plan);
  expect(stored()).toHaveLength(1);
  expect(result.current.notice).toBe('Plan actualizado.');
});
test('rechazo de completar no altera el plan; reintento, reversión y reprogramación persisten', async () => {
  const initial = seed();
  const {
    result
  } = renderHook(() => usePlan());
  server.use(http.patch('*/api/plan/:id', () => new HttpResponse(null, {
    status: 503
  }), {
    once: true
  }));
  await act(async () => {
    await result.current.toggle(id);
  });
  expect(result.current.failure.message).toMatch(/intacto/);
  expect(stored()).toEqual([initial]);
  expect(result.current.plan).toEqual([initial]);
  await act(async () => {
    await result.current.retry();
  });
  expect(stored()[0]).toMatchObject({
    completed: true,
    completedOn: dayKey()
  });
  await act(async () => {
    await result.current.reschedule(id, '2027-01-01');
  });
  expect(stored()[0]).toMatchObject({
    date: '2027-01-01',
    completed: true,
    completedOn: dayKey()
  });
  await act(async () => {
    await result.current.toggle(id);
  });
  expect(stored()[0]).toMatchObject({
    completed: false,
    completedOn: null
  });
});
test('rechazo de eliminación, descartar aviso y borrado confirmado', async () => {
  const initial = seed();
  const {
    result
  } = renderHook(() => usePlan());
  server.use(http.delete('*/api/plan/:id', () => HttpResponse.json({
    id: 'otro'
  }), {
    once: true
  }));
  await act(async () => {
    await result.current.remove(id);
  });
  expect(stored()).toEqual([initial]);
  expect(result.current.failure).not.toBeNull();
  act(() => result.current.dismiss());
  expect(result.current.failure).toBeNull();
  await act(async () => {
    await result.current.retry();
    await result.current.toggle('missing');
    await result.current.reschedule('missing', date);
  });
  expect(stored()).toEqual([initial]);
  await act(async () => {
    await result.current.remove(id);
  });
  expect(stored()).toEqual([]);
});
test('cuota local agotada: mantiene sesión, muestra advertencia y recupera guardado', async () => {
  const {
    result
  } = renderHook(() => usePlan());
  const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  await act(async () => {
    await result.current.add({
      id
    });
  });
  expect(result.current.plan).toHaveLength(1);
  expect(result.current.storageWarning).toBe(true);
  expect(stored()).toBeNull();
  spy.mockRestore();
  await act(async () => {
    await result.current.toggle(id);
  });
  expect(result.current.storageWarning).toBe(false);
  expect(stored()[0].completed).toBe(true);
});
test('descarta respuesta antigua al cambiar de recurso, sin sobrescribir la más reciente', async () => {
  const a = deferred(),
    b = deferred();
  const loadA = () => a.promise,
    loadB = () => b.promise;
  const {
    result,
    rerender
  } = renderHook(({
    key,
    load
  }) => useResourceState(key, load), {
    initialProps: {
      key: 'a',
      load: loadA
    }
  });
  expect(result.current.status).toBe('loading');
  rerender({
    key: 'b',
    load: loadB
  });
  expect(result.current.status).toBe('loading');
  await act(async () => {
    b.resolve('nuevo');
  });
  expect(result.current.data).toBe('nuevo');
  await act(async () => {
    a.resolve('obsoleto');
  });
  expect(result.current.data).toBe('nuevo');
});
test('rechazo, reintento forzado, inactividad y descarte de error antiguo', async () => {
  const a = deferred(),
    b = deferred();
  const load = jest.fn().mockReturnValueOnce(a.promise).mockReturnValueOnce(b.promise);
  const {
    result,
    rerender
  } = renderHook(({
    enabled
  }) => useResourceState('a', load, {
    enabled,
    idleWhenDisabled: true
  }), {
    initialProps: {
      enabled: false
    }
  });
  expect(result.current.status).toBe('idle');
  expect(load).not.toHaveBeenCalled();
  rerender({
    enabled: true
  });
  await act(async () => {
    a.reject(new Error('503'));
  });
  expect(result.current.error.message).toBe('503');
  act(() => result.current.retry());
  expect(result.current.status).toBe('loading');
  expect(load).toHaveBeenLastCalledWith({
    force: true
  });
  rerender({
    enabled: false
  });
  await act(async () => {
    b.reject(new Error('obsoleto'));
  });
  expect(result.current.status).toBe('idle');
});
