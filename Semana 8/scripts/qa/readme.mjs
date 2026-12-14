import { readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';

const start = '<!-- QA:START -->';
const end = '<!-- QA:END -->';
const pct = (n) => `${Number(n).toFixed(2).replace('.', ',')} %`;

/** Actualiza solo el bloque de resultados; nunca convierte una etapa fallida en aprobada. */
export async function updateReadme(root, report) {
  // En la entrega académica, el README principal está fuera de Semana 8.
  let path = resolve(root, 'README.md');
  let readme;
  try {
    readme = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT' || basename(root) !== 'Semana 8') throw error;
    path = resolve(root, '..', 'README.md');
    readme = await readFile(path, 'utf8');
  }
  const startAt = readme.indexOf(start);
  const endAt = readme.indexOf(end);
  if (startAt < 0 || endAt <= startAt) throw Error('Marcadores QA ausentes del README.');
  const logs = resolve(root, 'evidencias/qa');
  const stage = (name) => report.results.find((item) => item.name === name);
  const passed = (name) => stage(name)?.passed === true;
  const integration = await readFile(resolve(logs, '01-integraciones.log'), 'utf8');
  const regression = await readFile(resolve(logs, '02-regresion-http.log'), 'utf8');
  const integrationCount = Number(integration.match(/(\d+) comprobaciones aprobadas/)?.[1] ?? 0);
  const nodeCount = Number(regression.match(/ℹ tests (\d+)/)?.[1] ?? 0);
  const nodePassed = Number(regression.match(/ℹ pass (\d+)/)?.[1] ?? 0);
  const jest = report.jest;
  const e2e = report.e2e;
  let vulnerabilities = null;
  try {
    const raw = await readFile(resolve(logs, '07-audit.log'), 'utf8');
    const data = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    vulnerabilities = data.metadata?.vulnerabilities?.total ?? null;
  } catch { /* No existe una auditoría npm interpretable. */ }
  const total = integrationCount + nodePassed + (jest?.passed ?? 0) + (e2e?.result?.totalPassed ?? 0);
  const expected = 27 + 34 + (jest?.total ?? 144) + (e2e?.expectedTests ?? 13);
  const result = (name, detail) => `${passed(name) ? '✅' : '⚠️'} ${detail}`;
  const date = new Date(report.generatedAt).toLocaleString('es-CL', { timeZone: report.timezone });
  const lines = [
    start,
    `**Última ejecución registrada:** ${date} (${report.timezone}) · Node ${report.node} · ${report.platform}.`,
    '',
    '| Comprobación | Resultado |',
    '| :--- | :--- |',
    `| Integraciones | ${result('01-integraciones', `${integrationCount}/27 comprobaciones`)} |`,
    `| Regresión HTTP y validador de evidencias | ${result('02-regresion-http', `${nodePassed}/${nodeCount} pruebas (31 HTTP y 3 del validador)`)} |`,
    `| Jest, RTL y MSW | ${result('04-jest-cobertura', jest ? `${jest.passed}/${jest.total} pruebas · ${jest.suites} suites` : 'Sin resultado disponible')} |`,
    `| ESLint | ${result('03-eslint', passed('03-eslint') ? '0 errores y 0 advertencias' : 'Etapa no aprobada')} |`,
    `| Build | ${result('05-build', passed('05-build') ? 'Compilación de producción exitosa' : 'Etapa no aprobada')} |`,
    `| Cypress | ${result('06-cypress', e2e?.result ? `${e2e.result.totalPassed}/${e2e.expectedTests} pruebas` : 'Sin ejecución E2E válida en este entorno')} |`,
    `| Capturas | ${result('06-cypress', `${e2e?.validScreens ?? 0}/${e2e?.expectedScreens ?? 15} capturas válidas de esta ejecución`)} |`,
    `| npm audit | ${result('07-audit', vulnerabilities === null ? 'Sin resultado interpretable; repetir con acceso al registro' : `${vulnerabilities} vulnerabilidades reportadas`)} |`,
    `| Total de comprobaciones | **${total}/${expected} aprobadas** |`,
    `| Auditoría integral | **${report.passed ? '✅ Aprobada' : '⚠️ Pendiente de completar'} · ${report.results.filter(item => item.passed).length}/${report.results.length} etapas** |`,
    '',
    '### 💚 Cobertura de código',
    '',
    '| Métrica | Elementos cubiertos | Resultado | Umbral automático |',
    '| :--- | ---: | ---: | ---: |',
  ];
  for (const [key, label, minimum] of [['statements','Sentencias',95],['branches','Ramas',90],['functions','Funciones',95],['lines','Líneas',95]]) {
    const value = report.coverage?.[key];
    lines.push(`| ${label} | ${value ? `${value.covered}/${value.total}` : '—'} | ${value ? `**${pct(value.pct)}**` : 'Sin informe'} | ${minimum} % |`);
  }
  lines.push('', 'Los registros corresponden a esta ejecución. Los resultados de revisiones anteriores no se contabilizan como nuevas pruebas. Si una etapa no se ejecutó, la auditoría completa no se considera aprobada.', end);
  await writeFile(path, readme.slice(0, startAt) + lines.join('\n') + readme.slice(endAt + end.length));
}
