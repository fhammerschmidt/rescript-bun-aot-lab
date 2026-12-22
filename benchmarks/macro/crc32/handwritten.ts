/*
 * Adapted from js-compiled/benches/15-crc32.ts,
 * d81e82462098dca1b4a844b03914a972313485fb.
 * Copyright (c) 2026 João Lucas de Oliveira Lopes (MIT).
 * See upstream.ts and LICENSE.upstream.
 */
export function rawCrc32(n: number, seed: number): number {
  const table: Int32Array = new Int32Array(256);
  for (let i: number = 0; i < 256; i++) {
    let c: number = i;
    for (let k: number = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c | 0;
  }
  const buf: Uint8Array = new Uint8Array(n);
  let state: number = (123456789 + seed) | 0;
  for (let i: number = 0; i < n; i++) {
    // Match the source's IEEE-754 multiplication, not Math.imul.
    state = (state * 1103515245 + 12345) | 0;
    buf[i] = (state >>> 16) & 0xff;
  }
  let acc: number = 0;
  for (let r: number = 0; r < 40; r++) {
    if (r < n) buf[r] = (buf[r] + 1) & 0xff;
    let c: number = -1;
    for (let i: number = 0; i < n; i++) {
      c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    const signed: number = c ^ -1;
    const unsigned: number = signed < 0 ? signed + 4294967296 : signed;
    acc = acc + unsigned + r;
    while (4294967296 <= acc) acc -= 4294967296;
  }
  return acc;
}
export function crc32(n: number, seed: number): number {
  let acc = rawCrc32(n, seed);
  while (1000000007 <= acc) acc -= 1000000007;
  return acc | 0;
}
