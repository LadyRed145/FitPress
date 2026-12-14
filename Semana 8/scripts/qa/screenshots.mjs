/** Valida y organiza evidencia PNG sin modificar su contenido. */
import { readdir, readFile, mkdir, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { inspectPng } from './png.mjs';
import { viewports, expectedScreens } from '../../cypress/support/matrix.js';
async function walk(folder, prefix = '') {
  const files = [];
  try {
    for (const entry of await readdir(folder, {
      withFileTypes: true
    })) {
      const name = `${prefix}${entry.name}`;
      if (entry.isDirectory()) files.push(...(await walk(resolve(folder, entry.name), `${name}/`)));else if (entry.isFile() && name.endsWith('.png')) files.push(name);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return files;
}
export async function inspectScreens(folder) {
  const screenshots = await walk(folder);
  const missingScreens = [];
  const invalidScreens = [];
  const screenDimensions = [];
  const hashes = new Map();
  for (const name of expectedScreens) {
    const matches = screenshots.filter(file => file === name || file.endsWith(`/${name}`));
    if (!matches.length) {
      missingScreens.push(name);
      continue;
    }
    const expected = viewports[name.split('/')[0]];
    try {
      if (matches.length !== 1) throw Error('Ruta de captura duplicada');
      const png = await readFile(resolve(folder, matches[0]));
      const result = inspectPng(png, expected);
      screenDimensions.push({ name, expected, ...result });
      const duplicate = hashes.get(result.pixelHash);
      if (duplicate) throw Error(`Píxeles duplicados de ${duplicate}`);
      hashes.set(result.pixelHash, name);
    } catch (error) {
      invalidScreens.push({ name, expected, error: error.message });
    }
  }
  const unexpectedScreens = screenshots.filter(file => !expectedScreens.some(name => file === name || file.endsWith(`/${name}`)));
  return {
    screenshots,
    missingScreens,
    invalidScreens,
    screenDimensions,
    unexpectedScreens
  };
}

// Solo se llama después de validar todas las capturas y el resultado E2E.
export async function organizeScreens(folder, screenshots) {
  for (const name of expectedScreens) {
    const original = screenshots.find(file => file === name || file.endsWith(`/${name}`));
    const directory = resolve(folder, name.split('/')[0]);
    await mkdir(directory, {
      recursive: true
    });
    if (original !== name) await rename(resolve(folder, original), resolve(folder, name));
  }
  // Eliminar únicamente carpetas vacías creadas por Cypress, nunca diagnósticos.
  async function pruneEmpty(folder) {
    for (const entry of await readdir(folder, {
      withFileTypes: true
    })) {
      if (entry.isDirectory()) {
        const sub = resolve(folder, entry.name);
        await pruneEmpty(sub);
        if ((await readdir(sub)).length === 0) await rm(sub, {
          recursive: true
        });
      }
    }
  }
  await pruneEmpty(folder);
  return await walk(folder);
}
