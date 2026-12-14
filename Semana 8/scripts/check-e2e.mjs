/** Ejecuta Cypress contra procesos propios y conserva evidencias de la ejecución real. */
import { spawn } from 'node:child_process';
import { mkdir, rm, readFile, writeFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { performance } from 'node:perf_hooks';
import { expectedScreens } from '../cypress/support/matrix.js';
import { portableFile, portableText } from './qa/portable.mjs';
import { inspectScreens, organizeScreens } from './qa/screenshots.mjs';
const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'evidencias', 'e2e');
const browser = process.env.FITPRESS_E2E_BROWSER || 'firefox';
const expectedTests = 13;
const children = new Set();
const started = performance.now();
let interrupted = false;
await mkdir(out, {
  recursive: true
});
for (const name of ['screenshots', 'results.json', 'summary.json', 'server.log']) await rm(resolve(out, name), {
  recursive: true,
  force: true
});
await writeFile(resolve(out, 'server.log'), '');
const {
  createWriteStream
} = await import('node:fs');
const log = createWriteStream(resolve(out, 'server.log'), {
  flags: 'a'
});
function launch(file, args, quiet = false) {
  const child = spawn(process.execPath, [resolve(root, file), ...args], {
    cwd: root,
    env: {
      ...process.env,
      CI: 'true',
      FITPRESS_MOCK_PORT: '4174',
      GITHUB_PAGES: 'false'
    },
    stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit'
  });
  children.add(child);
  const result = new Promise(done => {
    child.once('error', error => {
      console.error(error.message);
      done(1);
    });
    child.once('close', code => {
      children.delete(child);
      done(code ?? 1);
    });
  });
  if (quiet) for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => {
    log.write(chunk);
  });
  return {
    child,
    result
  };
}
async function portFree(port) {
  return new Promise((done, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => server.close(done));
  });
}
async function ready(url, check, child) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (interrupted || child.exitCode !== null || child.signalCode !== null) throw new Error(`Proceso finalizado antes de estar listo: ${url}`);
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok && (await check(response))) return;
    } catch {/* Reintentar hasta límite. */}
    await delay(200);
  }
  throw new Error(`Servidor no disponible: ${url}`);
}
function stop() {
  interrupted = true;
  for (const child of children) child.kill('SIGTERM');
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
let failure = null,
  code = 1,
  result = null;
try {
  try {
    await access(resolve(root, 'node_modules/cypress/bin/cypress'));
  } catch {
    throw new Error('No está instalado el paquete Cypress. Instala las dependencias del proyecto antes de ejecutar QA.');
  }
  await access(resolve(root, 'node_modules/vite/bin/vite.js'));
  await portFree(4174);
  await portFree(5173);
  console.log(`Cypress · navegador ${browser} · verificando binario`);
  if ((await launch('node_modules/cypress/bin/cypress', ['verify']).result) !== 0) throw new Error('Cypress no está instalado o no puede ejecutarse. Ejecuta npm exec -- cypress install y npm exec -- cypress verify.');
  if (interrupted) throw new Error('Ejecución interrumpida.');
  const mock = launch('server/mock-api.mjs', [], true);
  await ready('http://127.0.0.1:4174/api/workouts', async r => (await r.json()).length === 12, mock.child);
  const vite = launch('node_modules/vite/bin/vite.js', ['--host', '127.0.0.1', '--port', '5173', '--strictPort'], true);
  await ready('http://127.0.0.1:5173/', async r => (await r.text()).includes('FitPress'), vite.child);
  await ready('http://127.0.0.1:5173/api/workouts', async r => (await r.json()).length === 12, vite.child);
  code = await launch('node_modules/cypress/bin/cypress', ['run', '--browser', browser, '--headless']).result;
  await portableFile(resolve(out, 'results.json'), root);
  result = JSON.parse(await readFile(resolve(out, 'results.json'), 'utf8'));
} catch (error) {
  failure = error.message;
  console.error(failure);
} finally {
  const pending = [...children];
  for (const child of pending) child.kill('SIGTERM');
  for (let i = 0; i < 25 && children.size; i++) await delay(200);
  for (const child of children) child.kill('SIGKILL');
  await new Promise(resolve => log.end(resolve));
  await portableFile(resolve(out, 'server.log'), root);
}
let {
  screenshots,
  missingScreens,
  invalidScreens,
  screenDimensions,
  unexpectedScreens
} = await inspectScreens(resolve(out, 'screenshots'));
if (invalidScreens.length) console.error('Capturas inválidas o recortadas:', JSON.stringify(invalidScreens));
const passed = !interrupted && !failure && code === 0 && result?.totalTests === expectedTests && result?.totalPassed === expectedTests && result?.totalFailed === 0 && result?.totalPending === 0 && result?.totalSkipped === 0 && missingScreens.length === 0 && invalidScreens.length === 0 && unexpectedScreens.length === 0;
if (passed) screenshots = await organizeScreens(resolve(out, 'screenshots'), screenshots);
const report = {
  generatedAt: new Date().toISOString(),
  browser,
  passed,
  code,
  failure: failure && portableText(failure, root),
  interrupted,
  expectedTests,
  expectedScreens: expectedScreens.length,
  missingScreens,
  invalidScreens,
  screenDimensions,
  unexpectedScreens,
  screenshots,
  result: result && { totalTests: result.totalTests, totalPassed: result.totalPassed, totalFailed: result.totalFailed, totalPending: result.totalPending, totalSkipped: result.totalSkipped },
  durationMs: Math.round(performance.now() - started)
};
await writeFile(resolve(out, 'summary.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`E2E: ${result?.totalPassed ?? 0}/${expectedTests} aprobadas; ${expectedScreens.length - missingScreens.length - invalidScreens.length}/${expectedScreens.length} capturas con dimensiones correctas; ${passed ? 'OK' : 'FALLO'}`);
console.log('Evidencias: evidencias/e2e/summary.json, results.json, server.log y screenshots/');
process.exitCode = passed ? 0 : 1;
