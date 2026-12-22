/*
 * Adapted from js-compiled/benches/15-crc32.ts,
 * d81e82462098dca1b4a844b03914a972313485fb.
 * Copyright (c) 2026 João Lucas de Oliveira Lopes (MIT).
 * See upstream.ts and LICENSE.upstream.
 */
export function rawCrc32(n        , seed        )         {
  const table             = new Int32Array(256);
  for (let i         = 0; i < 256; i++) {
    let c         = i;
    for (let k         = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c | 0;
  }
  const buf             = new Uint8Array(n);
  let state         = (123456789 + seed) | 0;
  for (let i         = 0; i < n; i++) {
    // Match the source's IEEE-754 multiplication, not Math.imul.
    state = (state * 1103515245 + 12345) | 0;
    buf[i] = (state >>> 16) & 0xff;
  }
  let acc         = 0;
  for (let r         = 0; r < 40; r++) {
    if (r < n) buf[r] = (buf[r] + 1) & 0xff;
    let c         = -1;
    for (let i         = 0; i < n; i++) {
      c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    const signed         = c ^ -1;
    const unsigned         = signed < 0 ? signed + 4294967296 : signed;
    acc = acc + unsigned + r;
    while (4294967296 <= acc) acc -= 4294967296;
  }
  return acc;
}
export function crc32(n        , seed        )         {
  let acc = rawCrc32(n, seed);
  while (1000000007 <= acc) acc -= 1000000007;
  return acc | 0;
}
