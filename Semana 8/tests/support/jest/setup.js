import "@testing-library/jest-dom";
import { workoutCache } from "../../../src/lib/queryCache.js";

// Cada prueba empieza con persistencia aislada.
afterEach(() => {
  workoutCache.clear();
  localStorage.clear();
  sessionStorage.clear();
});
