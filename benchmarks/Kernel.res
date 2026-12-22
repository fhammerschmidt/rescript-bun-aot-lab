let mask = 1023
let mix = (x, i) => Int.bitwiseAnd(x * 33 + i * 17 + 7, mask)
let numeric = (n, seed) => {
  let x = ref(seed)
  let f = ref(0.)
  for i in 0 to n - 1 {
    x := mix(x.contents, i)
    f := f.contents +. Int.toFloat(x.contents) *. 0.125
  }
  f.contents
}
type row = {id: int, value: int, selected: bool}
let makeRows = (n, seed) => {
  let rows = []
  for i in 0 to n - 1 {
    let v = mix(seed, i)
    Array.push(rows, {id: i, value: v, selected: Int.mod(v, 2) == 0})
  }
  rows
}
let records = (n, seed) => {
  let rows = makeRows(n, seed)
  let total = ref(0)
  for i in 0 to Array.length(rows) - 1 {
    let row = Array.getUnsafe(rows, i)
    if row.selected {total := mix(total.contents, row.value + row.id)}
    else {total := mix(total.contents, row.value - row.id)}
  }
  total.contents
}
type action = Add(int) | Sub(int) | Reset
let actionFor = v => switch Int.mod(v, 3) {
| 0 => Add(v)
| 1 => Sub(v)
| _ => Reset
}
let step = (a, v) => switch a {
| Add(x) => Int.bitwiseAnd(v + x, mask)
| Sub(x) => Int.bitwiseAnd(v - x, mask)
| Reset => 0
}
let variants = (n, seed) => {
  let x = ref(seed)
  let acc = ref(0)
  for i in 0 to n - 1 {
    x := mix(x.contents, i)
    acc := mix(acc.contents, step(actionFor(x.contents), acc.contents))
  }
  acc.contents
}
type rec ast = Lit(int) | Plus(ast, ast) | Neg(ast)
let rec makeAst = (depth, seed) => {
  if depth <= 0 {Lit(seed)}
  else if Int.mod(seed, 2) == 0 {
    Plus(makeAst(depth - 1, mix(seed, depth)), makeAst(depth - 1, mix(seed, depth + 1)))
  } else {Neg(makeAst(depth - 1, mix(seed, depth)))}
}
let rec evaluate = a => switch a {
| Lit(v) => v
| Plus(x, y) => evaluate(x) + evaluate(y)
| Neg(x) => -evaluate(x)
}
let ast = (n, seed) => {
  let total = ref(0)
  for i in 0 to n - 1 {total := mix(total.contents, evaluate(makeAst(4, mix(seed, i))))}
  total.contents
}
let rec loop = (i, n, acc) => i >= n ? acc : loop(i + 1, n, mix(acc, i))
let tail = (n, seed) => loop(0, n, seed)
let makeValues = (n, seed) => {
  let values = []
  for i in 0 to n - 1 {Array.push(values, mix(seed, i))}
  values
}
let checksum = values => {
  let out = ref(0)
  for i in 0 to Array.length(values) - 1 {out := mix(out.contents, Array.getUnsafe(values, i))}
  out.contents
}
let closures = (n, seed) => {
  let fn = x => mix(x, seed)
  checksum(Array.map(makeValues(n, seed), fn))
}
type state = {count: int, last: int, active: bool}
let applyState = (s, action) => {
  let count = step(action, s.count)
  {count, last: s.count, active: Int.mod(count, 2) == 0}
}
let states = (n, seed) => {
  let s = ref({count: seed, last: 0, active: false})
  let result = ref(0)
  for i in 0 to n - 1 {
    s := applyState(s.contents, actionFor(mix(seed, i)))
    result := mix(result.contents, s.contents.count + s.contents.last + (s.contents.active ? 1 : 0))
  }
  result.contents
}
type nested = Wrapped(option<result<int, int>>) | Absent
let wrapped = v => switch Int.mod(v, 4) {
| 0 => Wrapped(Some(Ok(v)))
| 1 => Wrapped(Some(Error(v)))
| 2 => Wrapped(None)
| _ => Absent
}
let unwrap = v => switch v {
| Wrapped(opt) => Option.mapOr(opt, 1, result =>
    switch result {
    | Ok(x) => x
    | Error(x) => -x
    }
  )
| Absent => 0
}
let options = (n, seed) => {
  let total = ref(0)
  for i in 0 to n - 1 {total := mix(total.contents, unwrap(wrapped(mix(seed, i))))}
  total.contents
}
let collections = (n, seed) => {
  let items = makeValues(n, seed)
  let selected = Array.filter(items, x => Int.mod(x, 3) == 0)
  let transformed = Array.map(selected, x => mix(x, seed))
  Array.sort(transformed, (a, b) => Int.toFloat(a - b))
  checksum(transformed)
}
let reconcile = (prev, seed) => {
  let next = []
  for i in 0 to Array.length(prev) - 1 {
    let row = Array.getUnsafe(prev, i)
    if Int.mod(row.id + seed, 5) != 0 {
      let updated = mix(row.value, seed)
      Array.push(next, {...row, value: updated, selected: Int.mod(updated, 2) == 0})
    }
  }
  next
}
let ui = (n, seed) => {
  let next = reconcile(makeRows(n, seed), seed)
  let total = ref(0)
  for i in 0 to Array.length(next) - 1 {
    let row = Array.getUnsafe(next, i)
    total := mix(total.contents, row.id + row.value + (row.selected ? 1 : 0))
  }
  mix(total.contents, Array.length(next))
}
