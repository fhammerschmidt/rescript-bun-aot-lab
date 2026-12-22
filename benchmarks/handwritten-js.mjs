// Independent idiomatic JS baseline: same tasks and inputs, no erased TS copy.
// Keep actual arrays, intermediate transforms, variant allocation, recursive AST,
// callbacks and immutable state; do not algebraically replace the workload.
const MASK = 1023;
function mix(x, index) {
  return (x * 33 + index * 17 + 7) & MASK;
}
export function numeric(n, seed) {
  let x = seed;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    x = mix(x, i);
    sum += x * 0.125;
  }
  return sum;
}
function makeRows(n, seed) {
  const rows = [];
  for (let id = 0; id < n; id++) {
    const value = mix(seed, id);
    rows.push({ id, value, selected: value % 2 === 0 });
  }
  return rows;
}
export function records(n, seed) {
  let total = 0;
  for (const { id, value, selected } of makeRows(n, seed)) {
    total = mix(total, selected ? value + id : value - id);
  }
  return total;
}
function actionFor(value) {
  switch (value % 3) {
    case 0: return { kind: "add", amount: value };
    case 1: return { kind: "sub", amount: value };
    default: return "reset";
  }
}
function step(action, value) {
  if (action === "reset") return 0;
  return (action.kind === "add" ? value + action.amount : value - action.amount) & MASK;
}
export function variants(n, seed) {
  let x = seed;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    x = mix(x, i);
    acc = mix(acc, step(actionFor(x), acc));
  }
  return acc;
}
function makeAst(depth, seed) {
  if (depth <= 0) return { kind: "lit", value: seed };
  if (seed % 2 === 0) {
    return { kind: "plus", left: makeAst(depth - 1, mix(seed, depth)), right: makeAst(depth - 1, mix(seed, depth + 1)) };
  }
  return { kind: "neg", expr: makeAst(depth - 1, mix(seed, depth)) };
}
function evaluate(expr) {
  switch (expr.kind) {
    case "lit": return expr.value;
    case "plus": return evaluate(expr.left) + evaluate(expr.right);
    case "neg": return -evaluate(expr.expr);
  }
}
export function ast(n, seed) {
  let total = 0;
  for (let i = 0; i < n; i++) total = mix(total, evaluate(makeAst(4, mix(seed, i))));
  return total;
}
export function tail(n, seed) {
  // Iteration is idiomatic JS; ReScript's tail calls are lowered to loops, too.
  let acc = seed;
  for (let i = 0; i < n; i++) acc = mix(acc, i);
  return acc;
}
function makeValues(n, seed) {
  const values = [];
  for (let i = 0; i < n; i++) values.push(mix(seed, i));
  return values;
}
function checksum(values) {
  let total = 0;
  for (const value of values) total = mix(total, value);
  return total;
}
export function closures(n, seed) {
  const transform = value => mix(value, seed);
  return checksum(makeValues(n, seed).map(transform));
}
function applyState(state, action) {
  const count = step(action, state.count);
  return { count, last: state.count, active: count % 2 === 0 };
}
export function states(n, seed) {
  let state = { count: seed, last: 0, active: false };
  let result = 0;
  for (let i = 0; i < n; i++) {
    state = applyState(state, actionFor(mix(seed, i)));
    result = mix(result, state.count + state.last + (state.active ? 1 : 0));
  }
  return result;
}
function wrapped(value) {
  switch (value % 4) {
    case 0: return { result: { ok: true, value } };
    case 1: return { result: { ok: false, value } };
    case 2: return { result: undefined };
    default: return null;
  }
}
function unwrap(value) {
  if (value === null) return 0;
  const result = value.result;
  if (result === undefined) return 1;
  return result.ok ? result.value : -result.value;
}
export function options(n, seed) {
  let total = 0;
  for (let i = 0; i < n; i++) total = mix(total, unwrap(wrapped(mix(seed, i))));
  return total;
}
export function collections(n, seed) {
  const values = makeValues(n, seed);
  const transformed = values.filter(value => value % 3 === 0).map(value => mix(value, seed));
  transformed.sort((a, b) => a - b);
  return checksum(transformed);
}
function reconcile(prev, seed) {
  return prev.filter(row => (row.id + seed) % 5 !== 0).map(row => {
    const value = mix(row.value, seed);
    return { ...row, value, selected: value % 2 === 0 };
  });
}
export function ui(n, seed) {
  const next = reconcile(makeRows(n, seed), seed);
  let total = 0;
  for (const row of next) total = mix(total, row.id + row.value + (row.selected ? 1 : 0));
  return mix(total, next.length);
}
