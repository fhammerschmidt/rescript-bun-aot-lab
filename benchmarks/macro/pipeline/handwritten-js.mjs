// Application-shaped pipeline: objects, Map, aggregation, sort.


function build(n        , seedOffset        )        {
  const out        = [];
  let seed         = 2024 + seedOffset;
  const cats           = ["alpha", "beta", "gamma", "delta", "epsilon"];
  for (let i         = 0; i < n; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    out.push({ id: i, cat: cats[seed % 5], value: seed % 10000 });
  }
  return out;
}

export function pipelineRaw(n        , seed        )         {
  const recs        = build(n, seed);

const agg                      = new Map();
for (let pass         = 0; pass < 5; pass++) {
  for (let i         = 0; i < recs.length; i++) {
    const r      = recs[i];
    const cur                     = agg.get(r.cat);
    agg.set(r.cat, (cur === undefined ? 0 : cur) + r.value);
  }
}

const keys           = [];
for (const k of agg.keys()) keys.push(k);
keys.sort();

let out         = 0;
for (let i         = 0; i < keys.length; i++) {
  const v                     = agg.get(keys[i]);
  out += v === undefined ? 0 : v;
}
  return out;
}

export function pipeline(n        , seed        )         {
  return pipelineRaw(n, seed) % 1000000007;
}
