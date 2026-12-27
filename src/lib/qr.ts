// Compact QR code generator (byte mode, ECC level L, versions 1-5, single block). Used for certificate verification codes.
const DATA_CW = [0, 19, 34, 55, 80, 108];
const EC_CW = [0, 7, 10, 15, 20, 26];
const ALIGN = [0, 0, 18, 22, 26, 30];

const EXP = new Uint8Array(512); const LOG = new Uint8Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]!; })();
const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a]! + LOG[b]!]!);

function rsEncode(data: number[], ecLen: number): number[] {
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]!; next[j + 1] ^= mul(gen[j]!, EXP[i]!); }
    gen = next;
  }
  const res = new Array(ecLen).fill(0);
  for (const d of data) {
    const f = d ^ res.shift()!; res.push(0);
    for (let j = 0; j < ecLen; j++) res[j] ^= mul(gen[j + 1]!, f);
  }
  return res;
}

function bch(value: number, poly: number, bits: number): number {
  let v = value << bits; const deg = Math.floor(Math.log2(poly));
  for (let i = Math.floor(Math.log2(v)); i >= deg; i--) if (v & (1 << i)) v ^= poly << (i - deg);
  return v;
}

export function qrMatrix(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)];
  let version = 0;
  for (let v = 1; v <= 5; v++) if (bytes.length <= DATA_CW[v]! - 2) { version = v; break; }
  if (!version) throw new Error('QR text too long');
  const size = 17 + 4 * version;
  const bits: number[] = [];
  const push = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  push(0b0100, 4); push(bytes.length, 8); bytes.forEach((b) => push(b, 8));
  const cap = DATA_CW[version]! * 8;
  push(0, Math.min(4, cap - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) push(pad, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const all = [...data, ...rsEncode(data, EC_CW[version]!)];
  const stream: number[] = []; all.forEach((b) => push2(stream, b));
  function push2(a: number[], b: number) { for (let i = 7; i >= 0; i--) a.push((b >> i) & 1); }

  const mod: (boolean | null)[][] = Array.from({ length: size }, () => new Array(size).fill(null));
  const set = (r: number, c: number, v: boolean) => { if (r >= 0 && c >= 0 && r < size && c < size) mod[r]![c] = v; };
  const finder = (r: number, c: number) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const on = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      set(r + dr, c + dc, on);
    }
  };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  if (version >= 2) { const p = ALIGN[version]!; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(p + dr, p + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1); }
  set(size - 8, 8, true);
  const reserved = mod.map((row) => row.map((v) => v !== null));
  for (let i = 0; i < 9; i++) { reserved[8]![i] = true; reserved[i]![8] = true; }
  for (let i = 0; i < 8; i++) { reserved[8]![size - 1 - i] = true; reserved[size - 1 - i]![8] = true; }

  const place = (maskId: number) => {
    const m = mod.map((r) => r.slice());
    let idx = 0; let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let n = 0; n < size; n++) {
        const r = up ? size - 1 - n : n;
        for (const c of [col, col - 1]) {
          if (reserved[r]![c]) continue;
          let bit = (stream[idx++] ?? 0) === 1;
          const masks = [(r + c) % 2, r % 2, c % 3, (r + c) % 3, (Math.floor(r / 2) + Math.floor(c / 3)) % 2, ((r * c) % 2) + ((r * c) % 3), (((r * c) % 2) + ((r * c) % 3)) % 2, (((r + c) % 2) + ((r * c) % 3)) % 2];
          const cond = maskId === 5 ? masks[5] === 0 : masks[maskId] === 0;
          if (cond) bit = !bit;
          m[r]![c] = bit;
        }
      }
      up = !up;
    }
    const fmt = ((0b01 << 3) | maskId); // ECC L = 01
    const f = ((fmt << 10) | bch(fmt, 0x537, 10)) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const bit = ((f >> i) & 1) === 1;
      if (i < 6) m[i]![8] = bit; else if (i === 6) m[7]![8] = bit; else if (i === 7) m[8]![8] = bit; else if (i === 8) m[8]![7] = bit; else m[8]![14 - i] = bit;
      if (i < 8) m[8]![size - 1 - i] = bit; else m[size - 15 + i]![8] = bit;
    }
    return m as boolean[][];
  };
  const penalty = (m: boolean[][]) => {
    let p = 0;
    for (let r = 0; r < size; r++) for (const line of [m[r]!, m.map((row) => row[r]!)]) {
      let run = 1;
      for (let i = 1; i < size; i++) { if (line[i] === line[i - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
    }
    for (let r = 0; r < size - 1; r++) for (let c = 0; c < size - 1; c++) if (m[r]![c] === m[r]![c + 1] && m[r]![c] === m[r + 1]![c] && m[r]![c] === m[r + 1]![c + 1]) p += 3;
    const dark = m.flat().filter(Boolean).length;
    p += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
    return p;
  };
  let best: boolean[][] | null = null; let bestP = Infinity;
  for (let k = 0; k < 8; k++) { const m = place(k); const p = penalty(m); if (p < bestP) { bestP = p; best = m; } }
  return best!;
}

export function qrSvg(text: string, px = 4): string {
  const m = qrMatrix(text); const n = m.length; const q = 4;
  let d = '';
  m.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + q},${r + q}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" width="${(n + 2 * q) * px}" height="${(n + 2 * q) * px}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
