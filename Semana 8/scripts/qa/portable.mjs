import { homedir } from 'node:os';
import { readFile, writeFile } from 'node:fs/promises';

/** Sustituye únicamente rutas del equipo por referencias portables. */
export function portableText(text, root) {
  return text.replaceAll(root + '/', './').replaceAll(root, '.').replaceAll(homedir() + '/', '~/');
}

export async function portableFile(file, root) {
  const original = await readFile(file, 'utf8');
  const portable = portableText(original, root);
  if (portable !== original) await writeFile(file, portable);
}
