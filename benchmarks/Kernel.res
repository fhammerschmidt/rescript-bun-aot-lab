external \"~-": int => int = "%negint"
external \"+": (int, int) => int = "%addint"
external \"-": (int, int) => int = "%subint"
external \"*": (int, int) => int = "%mulint"
external \"+.": (float, float) => float = "%addfloat"
external \"*.": (float, float) => float = "%mulfloat"
external \"==": ('a, 'a) => bool = "%equal"
external \"!=": ('a, 'a) => bool = "%notequal"
external \"<=": ('a, 'a) => bool = "%lessequal"
external \">=": ('a, 'a) => bool = "%greaterequal"
type ref<'a> = {mutable contents: 'a}
external ref: 'a => ref<'a> = "%makeref"
external \":=": (ref<'a>, 'a) => unit = "%refset"
external asFloat: int => float = "%floatofint"
external uncheckedGet: (array<'a>, int) => 'a = "%array_unsafe_get"
external length: array<'a> => int = "%array_length"
@send external push: (array<'a>, 'a) => int = "push"
@send external sort: (array<int>, (int, int) => int) => array<int> = "sort"
external mod: (int, int) => int = "%modint"
external bitand: (int, int) => int = "%andint"
external ignore: 'a => unit = "%ignore"
let mask = 1023
let mix = (x, i) => bitand(x * 33 + i * 17 + 7, mask)
let numeric = (n, seed) => {
  let x = ref(seed)
  let f = ref(0.)
  for i in 0 to n - 1 {
    x := mix(x.contents, i)
    f := f.contents +. asFloat(x.contents) *. 0.125
  }
  f.contents
}
type row = {id: int, value: int, selected: bool}
let makeRows = (n, seed) => {
  let rows = []
  for i in 0 to n - 1 {
    let v = mix(seed, i)
    push(rows, {id: i, value: v, selected: mod(v, 2) == 0})->ignore
  }
  rows
}
let records = (n, seed) => {
  let rows = makeRows(n, seed)
  let total = ref(0)
  for i in 0 to length(rows) - 1 {
    let row = uncheckedGet(rows, i)
    if row.selected {total := mix(total.contents, row.value + row.id)}
    else {total := mix(total.contents, row.value - row.id)}
  }
  total.contents
}
type action = Add(int) | Sub(int) | Reset
let actionFor = v => switch mod(v, 3) {
| 0 => Add(v)
| 1 => Sub(v)
| _ => Reset
}
let step = (a, v) => switch a {
| Add(x) => bitand(v + x, mask)
| Sub(x) => bitand(v - x, mask)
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
  else if mod(seed, 2) == 0 {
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
@send external map: (array<int>, int => int) => array<int> = "map"
@send external filter: (array<int>, int => bool) => array<int> = "filter"
let makeValues = (n, seed) => {
  let values = []
  for i in 0 to n - 1 {push(values, mix(seed, i))->ignore}
  values
}
let checksum = values => {
  let out = ref(0)
  for i in 0 to length(values) - 1 {out := mix(out.contents, uncheckedGet(values, i))}
  out.contents
}
let closures = (n, seed) => {
  let fn = x => mix(x, seed)
  checksum(map(makeValues(n, seed), fn))
}
type state = {count: int, last: int, active: bool}
let applyState = (s, action) => {
  let count = step(action, s.count)
  {count, last: s.count, active: mod(count, 2) == 0}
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
let wrapped = v => switch mod(v, 4) {
| 0 => Wrapped(Some(Ok(v)))
| 1 => Wrapped(Some(Error(v)))
| 2 => Wrapped(None)
| _ => Absent
}
let unwrap = v => switch v {
| Wrapped(Some(Ok(x))) => x
| Wrapped(Some(Error(x))) => -x
| Wrapped(None) => 1
| Absent => 0
}
let options = (n, seed) => {
  let total = ref(0)
  for i in 0 to n - 1 {total := mix(total.contents, unwrap(wrapped(mix(seed, i))))}
  total.contents
}
let collections = (n, seed) => {
  let items = makeValues(n, seed)
  let selected = filter(items, x => mod(x, 3) == 0)
  let transformed = map(selected, x => mix(x, seed))
  checksum(sort(transformed, (a, b) => a - b))
}
let reconcile = (prev, seed) => {
  let next = []
  for i in 0 to length(prev) - 1 {
    let row = uncheckedGet(prev, i)
    if mod(row.id + seed, 5) != 0 {
      let updated = mix(row.value, seed)
      push(next, {...row, value: updated, selected: mod(updated, 2) == 0})->ignore
    }
  }
  next
}
let ui = (n, seed) => {
  let next = reconcile(makeRows(n, seed), seed)
  let total = ref(0)
  for i in 0 to length(next) - 1 {
    let row = uncheckedGet(next, i)
    total := mix(total.contents, row.id + row.value + (row.selected ? 1 : 0))
  }
  mix(total.contents, length(next))
}
