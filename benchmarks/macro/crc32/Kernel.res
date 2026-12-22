/*
 * Adapted from js-compiled/benches/15-crc32.ts,
 * d81e82462098dca1b4a844b03914a972313485fb.
 * Copyright (c) 2026 João Lucas de Oliveira Lopes (MIT).
 * See upstream.ts and LICENSE.upstream.
 */
let rawCrc32 = (n: int, seed: int) => {
  let table = Int32Array.fromLength(256)
  for i in 0 to 255 {
    let c = ref(i)
    for _k in 1 to 8 {
      c := if Int.bitwiseAnd(c.contents, 1) != 0 {
        Int.bitwiseXor(0 - 306674912, Int.shiftRightUnsigned(c.contents, 1))
      } else {
        Int.shiftRightUnsigned(c.contents, 1)
      }
    }
    table->Int32Array.set(i, c.contents)
  }
  let buf = Uint8Array.fromLength(n)
  let state = ref(123456789 + seed)
  for i in 0 to n - 1 {
    // The original uses IEEE-754 multiplication followed by |0, NOT imul.
    state := Int.fromFloat(Int.toFloat(state.contents) *. 1103515245. +. 12345.)
    buf->Uint8Array.set(i, Int.bitwiseAnd(Int.shiftRightUnsigned(state.contents, 16), 255))
  }
  let acc = ref(0.)
  for r in 0 to 39 {
    // Matches typed-array out-of-bounds write for tiny test inputs.
    let j = r
    if j < n {
      let byte = buf->Uint8Array.get(j)->Option.getUnsafe
      buf->Uint8Array.set(j, Int.bitwiseAnd(byte + 1, 255))
    }
    let c = ref(0 - 1)
    for i in 0 to n - 1 {
      // Loop bounds ensure the index exists; the upstream also uses unchecked access.
      let byte = buf->Uint8Array.get(i)->Option.getUnsafe
      let index = Int.bitwiseAnd(Int.bitwiseXor(c.contents, byte), 255)
      let cell = table->Int32Array.get(index)->Option.getUnsafe
      c := Int.bitwiseXor(cell, Int.shiftRightUnsigned(c.contents, 8))
    }
    let signed = Int.bitwiseXor(c.contents, 0 - 1)
    // Unsigned widening is explicit; the preview simplifies >>> 0 to identity.
    let unsigned = if signed < 0 {
      Int.toFloat(signed) +. 4294967296.
    } else {
      Int.toFloat(signed)
    }
    acc := acc.contents +. unsigned +. Int.toFloat(r)
    while 4294967296. <= acc.contents {
      acc := acc.contents -. 4294967296.
    }
  }
  acc.contents
}

let crc32 = (n, seed) => {
  let acc = ref(rawCrc32(n, seed))
  while 1000000007. <= acc.contents {
    acc := acc.contents -. 1000000007.
  }
  Int.fromFloat(acc.contents)
}
