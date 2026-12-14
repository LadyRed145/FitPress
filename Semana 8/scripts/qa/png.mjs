import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

const signature = Buffer.from('89504e470d0a1a0a', 'hex');
const table = Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc >>> 0;
});

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const distances = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
  return distances[0] <= distances[1] && distances[0] <= distances[2] ? a : distances[1] <= distances[2] ? b : c;
}

/** Comprueba todos los chunks y decodifica píxeles RGB/RGBA de las capturas Cypress.
 * El hash de píxeles detecta duplicados incluso con compresión o metadatos diferentes.
 */
export function inspectPng(png, expected) {
  if (!png.subarray(0, 8).equals(signature)) throw Error('Firma PNG inválida');
  let offset = 8;
  let actual;
  let channels;
  let ended = false;
  const data = [];
  while (offset < png.length) {
    if (offset + 12 > png.length) throw Error('Chunk PNG truncado');
    const length = png.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > png.length) throw Error('Chunk PNG truncado');
    const type = png.toString('ascii', offset + 4, offset + 8);
    const payload = png.subarray(offset + 8, end - 4);
    if (crc32(png.subarray(offset + 4, end - 4)) !== png.readUInt32BE(end - 4)) throw Error(`CRC inválido: ${type}`);
    if (!actual && type !== 'IHDR') throw Error('IHDR ausente');
    if (type === 'IHDR') {
      if (actual || length !== 13) throw Error('IHDR inválido');
      actual = [payload.readUInt32BE(0), payload.readUInt32BE(4)];
      if (actual.some((value, index) => value !== expected[index])) throw Error(`Dimensiones incorrectas: ${actual.join('x')}`);
      channels = payload[9] === 2 ? 3 : payload[9] === 6 ? 4 : 0;
      if (payload[8] !== 8 || !channels || payload[10] || payload[11] || payload[12]) throw Error('Formato de captura no admitido: se requiere RGB/RGBA de 8 bits sin entrelazado');
    } else if (type === 'IDAT') data.push(payload);
    else if (type === 'IEND') {
      if (length || end !== png.length) throw Error('IEND inválido');
      ended = true;
    }
    offset = end;
  }
  if (!ended || !data.length) throw Error('PNG incompleto');
  const [width, height] = actual;
  const stride = width * channels;
  const bytes = (stride + 1) * height;
  const raw = inflateSync(Buffer.concat(data), { maxOutputLength: bytes });
  if (raw.length !== bytes) throw Error('Datos de píxeles incompletos');
  const pixels = createHash('sha256').update(`${width}x${height}:${channels}:`);
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    const filter = raw[start];
    if (filter > 4) throw Error('Filtro PNG inválido');
    const row = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = previous[x];
      const diagonal = x >= channels ? previous[x - channels] : 0;
      const predictor = filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >>> 1 : filter === 4 ? paeth(left, up, diagonal) : 0;
      row[x] = (row[x] + predictor) & 255;
    }
    pixels.update(row);
    previous = row;
  }
  return { actual, sha256: createHash('sha256').update(png).digest('hex'), pixelHash: pixels.digest('hex') };
}
