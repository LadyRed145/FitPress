import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, inspectPng } from '../../scripts/qa/png.mjs';
import { inspectScreens } from '../../scripts/qa/screenshots.mjs';

// PNG sintético exclusivamente para probar el validador. Nunca se usa como evidencia E2E.
function chunk(type, payload) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(payload.length);
  header.write(type, 4);
  const body = Buffer.concat([header, payload]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body.subarray(4)));
  return Buffer.concat([body, crc]);
}
function image(width, height, compression = 6) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, {level:compression})), chunk('IEND', Buffer.alloc(0))]);
}

test('PNG: CRC de referencia y contenido decodificado', () => {
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
  const a = inspectPng(image(3, 2, 1), [3, 2]);
  const b = inspectPng(image(3, 2, 9), [3, 2]);
  assert.deepEqual(a.actual, [3, 2]);
  assert.equal(a.pixelHash, b.pixelHash);
  assert.notEqual(a.sha256, b.sha256);
});

test('PNG: rechaza recorte, CRC alterado y archivo truncado', () => {
  const source = image(3, 2);
  assert.throws(() => inspectPng(source, [3, 3]), /Dimensiones/);
  assert.throws(() => inspectPng(source.subarray(0, source.length - 1), [3, 2]), /truncado/);
  const corrupt = Buffer.from(source); corrupt[42] ^= 1;
  assert.throws(() => inspectPng(corrupt, [3, 2]), /CRC/);
});

test('evidencias: detecta faltantes, duplicados de píxeles y capturas adicionales', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'fitpress-evidence-'));
  try {
    await mkdir(join(dir, 'movil'));
    await writeFile(join(dir, 'movil/01-inicio.png'), image(390,844,1));
    await writeFile(join(dir, 'movil/02-catalogo.png'), image(390,844,9));
    await writeFile(join(dir, 'extra.png'), image(3,2));
    const result = await inspectScreens(dir);
    assert.equal(result.missingScreens.length,13);
    assert.match(result.invalidScreens[0].error,/Píxeles duplicados/);
    assert.deepEqual(result.unexpectedScreens,['extra.png']);
  } finally { await rm(dir,{recursive:true,force:true}); }
});
