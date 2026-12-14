/** Caché de lecturas válidas, acotada en memoria. No contiene el plan personal. */
export function createQueryCache({
  ttl = 300_000,
  limit = 32,
  now = Date.now
} = {}) {
  const entries = new Map();
  const pending = new Map();
  function clear() {
    entries.clear();
    // Las respuestas anteriores a clear() no pueden repoblar la caché.
    pending.clear();
  }
  function read(key, loader, {
    force = false
  } = {}) {
    const current = pending.get(key);
    if (current) return current;
    const saved = entries.get(key);
    if (!force && saved && saved.expires > now()) return Promise.resolve(saved.data);
    entries.delete(key);
    const request = Promise.resolve().then(loader).then(data => {
      if (pending.get(key) === request) {
        entries.set(key, {
          data,
          expires: now() + ttl
        });
        if (entries.size > limit) entries.delete(entries.keys().next().value);
      }
      return data;
    }).finally(() => {
      if (pending.get(key) === request) pending.delete(key);
    });
    pending.set(key, request);
    return request;
  }
  return {
    read,
    clear
  };
}
export const workoutCache = createQueryCache();
