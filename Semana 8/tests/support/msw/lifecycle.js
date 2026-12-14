import { server } from "./server.js";

// MSW intercepta fetch; jsdom necesita resolver las rutas relativas explícitamente.
let interceptedFetch;
beforeAll(() => {
  server.listen({
    onUnhandledRequest: "error"
  });
  interceptedFetch = globalThis.fetch;
  globalThis.fetch = (input, options) => {
    const target = typeof input === "string" ? new URL(input, window.location.href).href : input;
    return interceptedFetch(target, options);
  };
});

// Cada caso comienza sin overrides, cachés ni persistencia de otros casos.
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  globalThis.fetch = interceptedFetch;
  server.close();
});
