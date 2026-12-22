// Port of jlucaso1/js-compiled's 51-pipeline (MIT; see LICENSE.upstream).
type record = {id: int, cat: string, value: float}

let build = (n, seed) => {
  let rows: array<record> = []
  let state = ref(2024 + seed)
  let cats = ["alpha", "beta", "gamma", "delta", "epsilon"]
  for i in 0 to n - 1 {
    // Upstream deliberately uses JS Number multiplication (NOT Math.imul).
    state := Int.bitwiseAnd(
      Int.fromFloat(Int.toFloat(state.contents) *. 1103515245. +. 12345.),
      0x7fffffff,
    )
    let s = state.contents
    rows->Array.push({
      id: i,
      cat: cats->Array.getUnsafe(Int.mod(s, 5)),
      value: Int.toFloat(Int.mod(s, 10000)),
    })
  }
  rows
}

let pipelineRaw = (n, seed) => {
  let recs = build(n, seed)
  let agg: Map.t<string, float> = Map.make()
  for _pass in 0 to 4 {
    for i in 0 to recs->Array.length - 1 {
      let r = recs->Array.getUnsafe(i)
      let cur = agg->Map.get(r.cat)->Option.getOr(0.)
      agg->Map.set(r.cat, cur +. r.value)
    }
  }
  let keys = agg->Map.keys->IteratorObject.asIterable->Array.fromIterable
  // The five fixed ASCII categories use the same lexicographic order as JS sort().
  keys->Array.sort((a, b) => a === b ? Ordering.equal : a < b ? Ordering.less : Ordering.greater)
  let out = ref(0.)
  for i in 0 to keys->Array.length - 1 {
    out := out.contents +. agg->Map.get(keys->Array.getUnsafe(i))->Option.getOr(0.)
  }
  out.contents
}

let pipeline = (n, seed) => Float.mod(pipelineRaw(n, seed), 1000000007.)
