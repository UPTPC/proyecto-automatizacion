// NUEVO: Generador determinista de imágenes PNG rasterizadas sin dependencias nativas (para retos IA multimodales)
import { deflateSync } from 'node:zlib';

const FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

class PixelCanvas {
  readonly width: number;
  readonly height: number;
  readonly rgb: Uint8Array;

  constructor(width: number, height: number, bg: [number, number, number]) {
    this.width = width;
    this.height = height;
    this.rgb = new Uint8Array(width * height * 3);
    for (let i = 0; i < width * height; i++) {
      const idx = i * 3;
      this.rgb[idx] = bg[0];
      this.rgb[idx + 1] = bg[1];
      this.rgb[idx + 2] = bg[2];
    }
  }

  setPixel(x: number, y: number, c: [number, number, number]): void {
    const ix = Math.trunc(x);
    const iy = Math.trunc(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const idx = (iy * this.width + ix) * 3;
    this.rgb[idx] = c[0];
    this.rgb[idx + 1] = c[1];
    this.rgb[idx + 2] = c[2];
  }

  fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.setPixel(x + dx, y + dy, c);
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, thickness: number, c: [number, number, number]): void {
    this.fillRect(x, y, w, thickness, c);
    this.fillRect(x, y + h - thickness, w, thickness, c);
    this.fillRect(x, y, thickness, h, c);
    this.fillRect(x + w - thickness, y, thickness, h, c);
  }

  drawText(x: number, y: number, text: string, scale: number, c: [number, number, number]): void {
    const clean = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
    let cursorX = x;
    const step = 6 * scale;
    for (const ch of clean) {
      const glyph = FONT_5X7[ch] || FONT_5X7[' '];
      if (glyph) {
        for (let row = 0; row < 7; row++) {
          const bits = glyph[row]!;
          for (let col = 0; col < 5; col++) {
            if (bits[col] === '1') {
              this.fillRect(cursorX + col * scale, y + row * scale, scale, scale, c);
            }
          }
        }
      }
      cursorX += step;
    }
  }

  toPngBase64DataToken(): string {
    const stride = this.width * 3 + 1;
    const raw = Buffer.alloc(stride * this.height);
    for (let y = 0; y < this.height; y++) {
      const rowStart = y * stride;
      raw[rowStart] = 0; // filter None
      raw.set(this.rgb.subarray(y * this.width * 3, (y + 1) * this.width * 3), rowStart + 1);
    }

    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.width, 0);
    ihdr.writeUInt32BE(this.height, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 2; // RGB
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    const idat = deflateSync(raw);
    const pngBuf = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      pngChunk('IHDR', ihdr),
      pngChunk('IDAT', idat),
      pngChunk('IEND', Buffer.alloc(0)),
    ]);
    return `base64:image/png;${pngBuf.toString('base64')}`;
  }
}

/**
 * Generates realistic industrial motor nameplate PNG (unreadable via raw strings; requires Vision AI / human inspection).
 */
export function buildMotorNameplatePngToken(): string {
  const W = 760;
  const H = 430;
  const canvas = new PixelCanvas(W, H, [34, 41, 52]);

  // Subtle brushed-steel scanline variation
  for (let y = 0; y < H; y++) {
    const delta = ((y * 17) % 11) - 5;
    for (let x = 0; x < W; x += 2) {
      const idx = (y * W + x) * 3;
      canvas.rgb[idx] = Math.max(0, Math.min(255, canvas.rgb[idx]! + delta));
      canvas.rgb[idx + 1] = Math.max(0, Math.min(255, canvas.rgb[idx + 1]! + delta));
      canvas.rgb[idx + 2] = Math.max(0, Math.min(255, canvas.rgb[idx + 2]! + delta));
    }
  }

  // Outer industrial border & rivets
  canvas.strokeRect(14, 14, W - 28, H - 28, 4, [185, 198, 214]);
  for (const [rx, ry] of [[28, 28], [W - 44, 28], [28, H - 44], [W - 44, H - 44]]) {
    canvas.fillRect(rx!, ry!, 16, 16, [150, 165, 185]);
  }

  // Header band
  canvas.fillRect(28, 28, W - 56, 56, [22, 92, 145]);
  canvas.drawText(60, 44, 'MOTOR TRIFASICO INDUCCION - PLANTA UPTPC', 2, [245, 250, 255]);

  // Spec grid rows
  const rows: Array<[string, string, string, string]> = [
    ['MODELO: WEG-W22-4P', 'SERIE: M204-8841', 'TAG: MOT-C14', ''],
    ['POTENCIA: 25 HP', 'FREC: 60 HZ', 'RPM: 1765', ''],
    ['VOLTAJE: 440 V', 'CORRIENTE: 32.5 A', 'AISL: F / IP55', ''],
    ['ROD. DEL: 6309-2Z', 'ROD. TRAS: 6208-2Z', 'F.S.: 1.15', ''],
    ['GRASA: POLYREX EM', 'FRAME: 284T', 'PESO: 215 KG', ''],
  ];

  let yPos = 104;
  for (const [c1, c2, c3] of rows) {
    canvas.strokeRect(28, yPos, W - 56, 52, 2, [105, 120, 140]);
    canvas.drawText(42, yPos + 18, c1, 2, [235, 240, 245]);
    canvas.drawText(312, yPos + 18, c2, 2, [235, 240, 245]);
    canvas.drawText(558, yPos + 18, c3, 2, [255, 210, 90]);
    yPos += 58;
  }

  return canvas.toPngBase64DataToken();
}

export interface ScannedTableRowSpec {
  tag: string;
  temp: string;
  vib: string;
  estado: 'NORMAL' | 'FUERA DE RANGO';
}

/**
 * Generates an inspection sheet PNG table (requires Vision/OCR AI to extract filtered rows).
 */
export function buildInspectionSheetPngToken(rows: ScannedTableRowSpec[]): string {
  const W = 780;
  const rowH = 34;
  const headerH = 92;
  const H = headerH + (rows.length + 1) * rowH + 28;
  const canvas = new PixelCanvas(W, H, [242, 244, 248]);

  // Subtle paper scanner speckles
  for (let i = 0; i < 650; i++) {
    const sx = (i * 293 + 17) % W;
    const sy = (i * 197 + 41) % H;
    canvas.setPixel(sx, sy, [205, 210, 218]);
  }

  canvas.fillRect(20, 18, W - 40, 48, [18, 52, 96]);
  canvas.drawText(36, 34, 'REGISTRO INSPECCION TERMICA Y VIBRACION - SEDE MORON', 2, [255, 255, 255]);

  const colX = [24, 190, 340, 495, W - 24];
  let y = 82;

  // Table header
  canvas.fillRect(24, y, W - 48, rowH, [215, 224, 236]);
  canvas.strokeRect(24, y, W - 48, rowH, 2, [40, 55, 75]);
  canvas.drawText(colX[0]! + 10, y + 10, 'TAG_EQUIPO', 2, [15, 25, 40]);
  canvas.drawText(colX[1]! + 10, y + 10, 'TEMP_C', 2, [15, 25, 40]);
  canvas.drawText(colX[2]! + 10, y + 10, 'VIB_MMS', 2, [15, 25, 40]);
  canvas.drawText(colX[3]! + 10, y + 10, 'ESTADO', 2, [15, 25, 40]);
  y += rowH;

  for (let idx = 0; idx < rows.length; idx++) {
    const r = rows[idx]!;
    const bg: [number, number, number] = idx % 2 === 0 ? [252, 252, 254] : [244, 247, 252];
    canvas.fillRect(24, y, W - 48, rowH, bg);
    canvas.strokeRect(24, y, W - 48, rowH, 1, [140, 155, 175]);
    const stColor: [number, number, number] = r.estado === 'FUERA DE RANGO' ? [185, 28, 28] : [25, 35, 50];
    canvas.drawText(colX[0]! + 10, y + 10, r.tag, 2, [20, 30, 45]);
    canvas.drawText(colX[1]! + 10, y + 10, r.temp, 2, [20, 30, 45]);
    canvas.drawText(colX[2]! + 10, y + 10, r.vib, 2, [20, 30, 45]);
    canvas.drawText(colX[3]! + 10, y + 10, r.estado, 2, stColor);
    y += rowH;
  }

  return canvas.toPngBase64DataToken();
}
