/*
 * Adapted from js-compiled/benches/15-crc32.ts,
 * d81e82462098dca1b4a844b03914a972313485fb.
 * Copyright (c) 2026 João Lucas de Oliveira Lopes (MIT).
 * See upstream.ts and LICENSE.upstream.
 */
external \"+": (int, int) => int = "%addint"
external \"-": (int, int) => int = "%subint"
external \"+.": (float, float) => float = "%addfloat"
external \"-.": (float, float) => float = "%subfloat"
external \"*.": (float, float) => float = "%mulfloat"
external \"!=": (int, int) => bool = "%notequal"
external \"<": ('a, 'a) => bool = "%lessthan"
external \"<=": ('a, 'a) => bool = "%lessequal"
external bitand: (int, int) => int = "%andint"
external bitxor: (int, int) => int = "%xorint"
external lsr: (int, int) => int = "%lsrint"
external asFloat: int => float = "%floatofint"
external toInt: float => int = "%intoffloat"
type ref<'a> = {mutable contents: 'a}
external ref: 'a => ref<'a> = "%makeref"
external \":=": (ref<'a>, 'a) => unit = "%refset"

type int32Array
@new external int32Array: int => int32Array = "Int32Array"
@get_index external get32: (int32Array, int) => int = ""
@set_index external put32: (int32Array, int, int) => unit = ""
type uint8Array
@new external uint8Array: int => uint8Array = "Uint8Array"
@get_index external get8: (uint8Array, int) => int = ""
@set_index external put8: (uint8Array, int, int) => unit = ""

let rawCrc32 = (n: int, seed: int) => {
  let table = int32Array(256)
  for i in 0 to 255 {
    let c = ref(i)
    for _k in 1 to 8 {
      c := if bitand(c.contents, 1) != 0 {
        bitxor(0 - 306674912, lsr(c.contents, 1))}
        else {lsr(c.contents, 1)}
    }
    put32(table, i, c.contents)
  }
  let buf = uint8Array(n)
  let state = ref(123456789 + seed)
  for i in 0 to n - 1 {
    // The original uses IEEE-754 multiplication followed by |0, NOT imul.
    state := toInt(asFloat(state.contents) *. 1103515245. +. 12345.)
    put8(buf, i, bitand(lsr(state.contents, 16), 255))
  }
  let acc = ref(0.)
  for r in 0 to 39 {
    // Matches typed-array out-of-bounds write for tiny test inputs.
    let j = r
    if j < n {put8(buf, j, bitand(get8(buf, j) + 1, 255))}
    let c = ref(0 - 1)
    for i in 0 to n - 1 {
      c := bitxor(get32(table, bitand(bitxor(c.contents, get8(buf, i)), 255)), lsr(c.contents, 8))
    }
    let signed = bitxor(c.contents, 0 - 1)
    // Unsigned widening is explicit; the preview simplifies >>> 0 to identity.
    let unsigned = if signed < 0 {asFloat(signed) +. 4294967296.} else {asFloat(signed)}
    acc := acc.contents +. unsigned +. asFloat(r)
    while 4294967296. <= acc.contents {acc := acc.contents -. 4294967296.}
  }
  acc.contents
}
let crc32 = (n, seed) => {
  let acc = ref(rawCrc32(n, seed))
  while 1000000007. <= acc.contents {acc := acc.contents -. 1000000007.}
  toInt(acc.contents)
}
