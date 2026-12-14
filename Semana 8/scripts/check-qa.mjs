/** Ejecuta las etapas de QA independientemente; conserva logs y falla si falla alguna. */
import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { portableFile, portableText } from './qa/portable.mjs';
import { updateReadme } from './qa/readme.mjs';
const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'evidencias', 'qa');
await mkdir(output, {
  recursive: true
});
const stages = [['01-integraciones', process.execPath, ['tests/http/integrations.mjs']], ['02-regresion-http', process.execPath, ['--test', '--test-reporter=spec', 'tests/http/regression.test.mjs', 'tests/http/evidence.test.mjs']], ['03-eslint', 'npm', ['run', 'lint']], ['04-jest-cobertura', 'npm', ['run', 'test:coverage', '--', '--json', '--outputFile=evidencias/qa/jest-results.json']], ['05-build', 'npm', ['run', 'build']], ['06-cypress', process.execPath, ['scripts/check-e2e.mjs']], ['07-audit', 'npm', ['audit', '--audit-level=low', '--json', '--fetch-retries=0', '--fetch-timeout=15000']]];
// Nunca reutilizar resultados de una ejecución anterior como evidencia nueva.
for (const [name] of stages) await rm(resolve(output, `${name}.log`), {
  force: true
});
for (const name of ['summary.json', 'jest-results.json']) await rm(resolve(output, name), {
  force: true
});
await rm(resolve(root, 'coverage'), {
  recursive: true,
  force: true
});
await rm(resolve(root, 'evidencias', 'e2e', 'summary.json'), {
  force: true
});
const auditStart = performance.now();
const results = [];
async function runStage([name, command, args], background = false) {
  const start = performance.now();
  if (!background) console.log(`\n=== ${name} ===`);
  const log = createWriteStream(resolve(output, `${name}.log`));
  const child = spawn(command, args, {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      CI: 'true',
      FORCE_COLOR: '0'
    }
  });
  for (const [stream, target] of [[child.stdout, process.stdout], [child.stderr, process.stderr]]) stream.on('data', chunk => {
    log.write(chunk);
    if (!background) target.write(chunk);
  });
  const result = await new Promise(resolve => {
    child.once('error', error => {
      log.write(`${error.message}\n`);
      resolve({
        code: 1,
        signal: null
      });
    });
    child.once('close', (code, signal) => resolve({
      code,
      signal
    }));
  });
  log.end();
  await once(log, 'finish');
  await portableFile(resolve(output, `${name}.log`), root);
  return {
    name,
    command: [portableText(command, root), ...args],
    ...result,
    passed: result.code === 0,
    durationMs: Math.round(performance.now() - start)
  };
}
// El timeout HTTP real espera diez segundos sin ocupar CPU de forma significativa.
// Puertos efímeros y procesos separados: puede solaparse con lint, Jest y build.
results.push(await runStage(stages[0]));
console.log('\n=== 02-regresion-http (en paralelo con 03–05; registro independiente) ===');
const httpRun = runStage(stages[1], true);
for (const stage of stages.slice(2, 5)) results.push(await runStage(stage));
const httpResult = await httpRun;
console.log('\n=== 02-regresion-http · resultado ===');
process.stdout.write(await readFile(resolve(output, '02-regresion-http.log'), 'utf8'));
results.splice(1, 0, httpResult);
// Cypress no compite con Jest o build: los procesos pesados quedan aislados.
for (const stage of stages.slice(5)) results.push(await runStage(stage));
let jest = null,
  coverage = null,
  e2e = null;
try {
  await portableFile(resolve(output, 'jest-results.json'), root);
  const value = JSON.parse(await readFile(resolve(output, 'jest-results.json'), 'utf8'));
  jest = {
    total: value.numTotalTests,
    passed: value.numPassedTests,
    failed: value.numFailedTests,
    pending: value.numPendingTests,
    suites: value.numTotalTestSuites,
    failedSuites: value.numFailedTestSuites,
    todo: value.numTodoTests
  };
} catch {/* Sin resultado: se indica null. */}
try {
  await portableFile(resolve(root, 'coverage', 'coverage-summary.json'), root);
  await portableFile(resolve(root, 'coverage', 'lcov.info'), root);
  coverage = JSON.parse(await readFile(resolve(root, 'coverage', 'coverage-summary.json'), 'utf8')).total;
} catch {/* Sin cobertura: se indica null. */}
try {
  e2e = JSON.parse(await readFile(resolve(root, 'evidencias', 'e2e', 'summary.json'), 'utf8'));
} catch {/* Sin informe E2E. */}
const passed = e2e?.passed === true && results.every(item => item.passed) && jest !== null && jest.total >= 144 && jest.passed === jest.total && jest.failed === 0 && jest.pending === 0 && jest.failedSuites === 0 && (jest.todo ?? 0) === 0 && coverage !== null;
const durationMs = Math.round(performance.now() - auditStart);
const report = {
  durationMs,
  generatedAt: new Date().toISOString(),
  node: process.version,
  platform: process.platform,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  passed,
  results,
  jest,
  coverage,
  e2e: e2e && { passed: e2e.passed, expectedTests: e2e.expectedTests, expectedScreens: e2e.expectedScreens, result: e2e.result, validScreens: e2e.expectedScreens - e2e.missingScreens.length - e2e.invalidScreens.length }
};
await writeFile(resolve(output, 'summary.json'), JSON.stringify(report, null, 2) + '\n');
console.log('\n=== Resumen QA ===');
for (const item of results) console.log(`${item.passed ? 'OK' : 'FALLO'} ${item.name} (${item.durationMs} ms)`);
if (jest) console.log(`Jest: ${jest.passed}/${jest.total} pruebas, ${jest.suites} suites; ${jest.failed} fallidas, ${jest.pending} pendientes.`);
if (coverage) for (const [metric, value] of Object.entries(coverage)) console.log(`${metric}: ${value.pct}%`);
if (e2e) console.log(`Cypress: ${e2e.result?.totalPassed ?? 0}/${e2e.expectedTests}; capturas ${e2e.expectedScreens - e2e.missingScreens.length - (e2e.invalidScreens?.length ?? 0)}/${e2e.expectedScreens}.`);
console.log(`Tiempo de pared QA: ${durationMs} ms (etapas 02–05 solapadas).`);
console.log('Evidencias: evidencias/qa/summary.json, logs, coverage/lcov-report/index.html y evidencias/e2e/.');
try {
  await updateReadme(root, report);
  console.log('README.md: resultados actualizados desde esta ejecución.');
} catch (error) {
  console.error(`No se pudo actualizar el README: ${error.message}`);
  process.exitCode = 1;
}
process.exitCode ||= passed ? 0 : 1;
