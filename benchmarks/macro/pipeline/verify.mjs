// Verify the port against the pinned, unmodified upstream TS, not against another port.
import { readFileSync, existsSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] ?? here);
const bench = [root, resolve(root, 'benchmarks')].find(dir => existsSync(resolve(dir, 'generated/js/Kernel.mjs')));
assert(bench, 'Missing emitted JS under staging root: ' + root);
const upstream = readFileSync(resolve(here, 'upstream.ts'), 'utf8');
// Verify vendored bytes against pinned Git blob identity.
const bytes = Buffer.from(upstream);
const sha = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
assert.equal(sha, '0db86afd080105bb4d0cf22c349245b3fa66f496');
function reference(n, seed) {
  // For seed=0, n=4,000,000 this executes the original source unchanged.
  const source = upstream.replace('build(4000000)', 'build(' + n + ')')
    .replace('let seed: number = 2024;', 'let seed: number = ' + (2024 + seed) + ';');
  let result;
  runInNewContext(stripTypeScriptTypes(source, {mode: 'strip'}), {
    console: {log: line => { assert.match(line, /^RESULT [0-9]+$/); result = Number(line.slice(7)); }},
  });
  assert(Number.isSafeInteger(result));
  return result;
}
const variants = [
  'handwritten.ts',
  'handwritten-js.mjs',
  'generated/js/Kernel.mjs',
  'generated/ts/Kernel.mts',
  'generated/ts-erased/Kernel.mts',
];
const cases = [[0, 0], [1, 0], [100, 13], [1000, 42], [20000, 1023], [100000, 7]];
const expected = cases.map(([n, seed]) => reference(n, seed));
const canonical = reference(4000000, 0);
assert.equal(canonical, 99180339350, 'Pinned canonical upstream result');
for (const variant of variants) {
  const name = resolve(bench, variant);
  assert(existsSync(name), 'Missing benchmark lane ' + name);
  const p = await import(pathToFileURL(name));
  for (let i = 0; i < cases.length; i++) {
    const [n, seed] = cases[i];
    assert.equal(p.pipelineRaw(n, seed), expected[i], variant + ' raw ' + n + '/' + seed);
    assert.equal(p.pipeline(n, seed), expected[i] % 1000000007, variant + ' bounded ' + n + '/' + seed);
  }
  if (variant === 'generated/js/Kernel.mjs') assert.equal(p.pipelineRaw(4000000, 0), canonical, variant + ' canonical workload');
}
console.log(JSON.stringify({workload:'pipeline', upstreamBlob:sha, canonical, cases, expected, comparisons:variants.length * cases.length * 2 + 1}));
