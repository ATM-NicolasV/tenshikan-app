// Génère les icônes PWA (PNG) sans dépendance : encodage PNG manuel via zlib.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { crc32 } from 'node:zlib';

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function png(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function drawIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = size / 2, cy = size / 2;
  const bg1 = [37, 99, 235]; // #2563eb
  const bg2 = [29, 78, 216]; // #1d4ed8
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      // fond : dégradé diagonal, coins arrondis (transparence hors cercle masquable)
      const t = (x + y) / (2 * size);
      let r = bg1[0] + (bg2[0] - bg1[0]) * t;
      let g = bg1[1] + (bg2[1] - bg1[1]) * t;
      let b = bg1[2] + (bg2[2] - bg1[2]) * t;
      let a = 255;
      // coins arrondis (rayon 20%)
      const rad = size * 0.2;
      const dx = Math.min(x, size - 1 - x);
      const dy = Math.min(y, size - 1 - y);
      if (dx < rad && dy < rad) {
        const ex = rad - dx, ey = rad - dy;
        if (ex * ex + ey * ey > rad * rad) a = 0;
      }
      // glyphe : anneau blanc (style badge/club) + barre
      const ddx = x - cx, ddy = y - cy;
      const dist = Math.sqrt(ddx * ddx + ddy * ddy);
      const outer = size * 0.30, inner = size * 0.20;
      let white = false;
      if (dist <= outer && dist >= inner) {
        // ouverture de l'anneau à droite (comme un "C")
        const ang = Math.atan2(ddy, ddx); // -PI..PI
        if (!(ang > -0.7 && ang < 0.7)) white = true;
      }
      // barre horizontale du "C"
      if (white === false && Math.abs(ddy) < size * 0.045 && x > cx + size * 0.05 && x < cx + outer) white = true;
      if (white) { r = 255; g = 255; b = 255; }
      buf[i] = Math.round(r); buf[i + 1] = Math.round(g); buf[i + 2] = Math.round(b); buf[i + 3] = a;
    }
  }
  return png(size, size, buf);
}

mkdirSync('public/icons', { recursive: true });
for (const s of [192, 512]) {
  writeFileSync(`public/icons/icon-${s}.png`, drawIcon(s));
  writeFileSync(`public/icons/icon-${s}-maskable.png`, drawIcon(s));
}
console.log('Icônes générées.');
