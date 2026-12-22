// Port of jlucaso1/js-compiled's 51-pipeline (MIT; see LICENSE.upstream).
external \"+": (int, int) => int = "%addint"
external \"-": (int, int) => int = "%subint"
external \"+.": (float, float) => float = "%addfloat"
external \"*.": (float, float) => float = "%mulfloat"
external asFloat: int => float = "%floatofint"
external toInt: float => int = "%intoffloat"
external mod: (int, int) => int = "%modint"
external fmod: (float, float) => float = "%modfloat"
external bitand: (int, int) => int = "%andint"
external ignore: 'a => unit = "%ignore"
type ref<'a> = {mutable contents: 'a}
external ref: 'a => ref<'a> = "%makeref"
external \":=": (ref<'a>, 'a) => unit = "%refset"
external uncheckedGet: (array<'a>, int) => 'a = "%array_unsafe_get"
external length: array<'a> => int = "%array_length"
@send external push: (array<'a>, 'a) => int = "push"
@send external sort: array<string> => array<string> = "sort"
type keyResult = {done: bool, value: option<string>}
type keyIterator = {next: unit => keyResult}
type rec aggregate = {get: string => option<float>, set: (string, float) => aggregate, keys: unit => keyIterator}
@new external makeAggregate: unit => aggregate = "Map"
@send external get: (aggregate, string) => option<float> = "get"
@send external set: (aggregate, string, float) => aggregate = "set"
@send external keys: aggregate => keyIterator = "keys"
@scope("Array") @val external arrayFromKeys: keyIterator => array<string> = "from"
type record = {id: int, cat: string, value: float}
let build = (n, seed) => {
  let rows: array<record> = []
  let state = ref(2024 + seed)
  let cats = ["alpha", "beta", "gamma", "delta", "epsilon"]
  for i in 0 to n - 1 {
    // Upstream deliberately uses JS Number multiplication (NOT Math.imul).
    state := bitand(toInt(asFloat(state.contents) *. 1103515245. +. 12345.), 0x7fffffff)
    let s = state.contents
    push(rows, {id: i, cat: uncheckedGet(cats, mod(s, 5)), value: asFloat(mod(s, 10000))})->ignore
  }
  rows
}
let valueOrZero = x => switch x {
| Some(value) => value
| None => 0.
}
let pipelineRaw = (n, seed) => {
  let recs = build(n, seed)
  let agg = makeAggregate()
  for _pass in 0 to 4 {
    for i in 0 to length(recs) - 1 {
      let r = uncheckedGet(recs, i)
      let cur = valueOrZero(get(agg, r.cat))
      set(agg, r.cat, cur +. r.value)->ignore
    }
  }
  let keys = keys(agg)->arrayFromKeys->sort
  let out = ref(0.)
  for i in 0 to length(keys) - 1 {
    out := out.contents +. valueOrZero(get(agg, uncheckedGet(keys, i)))
  }
  out.contents
}
let pipeline = (n, seed) => fmod(pipelineRaw(n, seed), 1000000007.)
