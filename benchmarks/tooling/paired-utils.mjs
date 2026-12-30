import assert from "node:assert/strict";
export const platforms = ["ios", "android", "web"];
export const lanes = ["original", "port"];
export const edits = ["no-op", "leaf", "shared"];
export const testLike = f => /(?:^|\/)(?:__tests__|tests|fixtures|__fixtures__|__mocks__|test|rescript-tests)(?:\/|$)/.test(f) ||
  /\.(?:test|spec|e2e|testSupport)\.(?:ts|tsx|js|jsx|res|resi)$/.test(f);
export const productionRoots = (files, lane) => files.filter(f => !testLike(f) && !(lane === "port" && /\.res\.js$/.test(f)));
export const rotate = (xs, i) => xs.map((_, j) => xs[(i + j) % xs.length]);
export function replaceOnce(s, a, b) {
  assert.equal(s.split(a).length, 2, "edit anchor: " + a);
  return s.replace(a, b);
}
export function expectedRows() {
  const rows = [];
  for (const lane of lanes) {
    for (const metric of ["real-project", "production-only", "format-write", "format-check"])
      rows.push({lane, metric, scope: "all"});
    for (const scope of edits) rows.push({lane, metric: "incremental", scope});
  }
  return rows;
}
export function validateRows(result, samples) {
  const series = [];
  for (const key of expectedRows()) {
    const rows = result.raw.filter(r => Object.entries(key).every(([k, v]) => r[k] === v));
    assert.equal(rows.length, samples, JSON.stringify(key));
    assert.deepEqual(rows.map(r => r.sample).sort((a,b)=>a-b), Array.from({length:samples},(_,i)=>i));
    assert(rows.every(r => r.status === 0 && Number.isFinite(r.ms) && r.ms > 0));
    const ms = rows.map(r => r.ms).sort((a,b)=>a-b);
    const phaseNames=Object.keys(rows[0].phases??{});
    assert(rows.every(r=>Object.keys(r.phases??{}).join()===phaseNames.join()));
    const phaseMedian=Object.fromEntries(phaseNames.map(p=>{const values=rows.map(r=>r.phases[p]).sort((a,b)=>a-b);assert(values.every(v=>Number.isFinite(v)&&v>0));return [p,values.length%2?values[(values.length-1)/2]:(values[values.length/2-1]+values[values.length/2])/2]}));
    series.push({...key, phaseMedian, median: ms.length % 2 ? ms[(ms.length-1)/2] : (ms[ms.length/2-1]+ms[ms.length/2])/2, p95: ms[Math.ceil(ms.length*.95)-1]});
  }
  assert.equal(result.raw.length, series.length * samples);
  return series;
}
