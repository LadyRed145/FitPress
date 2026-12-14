import { createQueryCache } from '../../src/lib/queryCache.js';
const deferred = () => {
  let resolve;
  let reject;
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
test('reutiliza durante cinco minutos, separa claves y expira en el límite', async () => {
  let now = 0;
  const cache = createQueryCache({
    now: () => now
  });
  const load = jest.fn().mockResolvedValueOnce('original').mockResolvedValueOnce('nuevo');
  expect(await cache.read('catalog', load)).toBe('original');
  now = 299_999;
  expect(await cache.read('catalog', load)).toBe('original');
  expect(await cache.read('detail:a', () => 'detalle')).toBe('detalle');
  now = 300_000;
  expect(await cache.read('catalog', load)).toBe('nuevo');
  expect(load).toHaveBeenCalledTimes(2);
});
test('deduplica solicitudes pendientes, fuerza lectura y no guarda errores', async () => {
  const cache = createQueryCache();
  const pending = deferred();
  const load = jest.fn(() => pending.promise);
  const first = cache.read('a', load);
  expect(cache.read('a', load, {
    force: true
  })).toBe(first);
  pending.resolve('ok');
  expect(await first).toBe('ok');
  expect(load).toHaveBeenCalledTimes(1);
  await expect(cache.read('a', () => Promise.reject(Error('503')), {
    force: true
  })).rejects.toThrow('503');
  expect(await cache.read('a', () => 'recuperado')).toBe('recuperado');
});
test('clear invalida solicitudes pendientes y el límite elimina la entrada más antigua', async () => {
  const cache = createQueryCache({
    limit: 2
  });
  const pending = deferred();
  const first = cache.read('a', () => pending.promise);
  cache.clear();
  expect(await cache.read('a', () => 'nuevo')).toBe('nuevo');
  pending.resolve('obsoleto');
  expect(await first).toBe('obsoleto');
  expect(await cache.read('a', () => 'incorrecto')).toBe('nuevo');
  await cache.read('b', () => 2);
  await cache.read('c', () => 3);
  expect(await cache.read('a', () => 'recargado')).toBe('recargado');
});
test('un rechazo anterior a clear no elimina una solicitud posterior', async () => {
  const cache = createQueryCache();
  const previous = deferred();
  const next = deferred();
  const old = cache.read('a', () => previous.promise);
  cache.clear();
  const current = cache.read('a', () => next.promise);
  previous.reject(Error('antiguo'));
  await expect(old).rejects.toThrow('antiguo');
  expect(cache.read('a', () => 'incorrecto')).toBe(current);
  next.resolve('vigente');
  expect(await current).toBe('vigente');
});
