import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const stage = resolve(process.argv[2], "benchmarks");
const reference = readFileSync(new URL("./upstream.ts", import.meta.url), "utf8");
const blobHash = data => createHash("sha1").update(`blob ${Buffer.byteLength(data)}\0`).update(data).digest("hex");
assert.equal(blobHash(reference), "0dad61659561209da558395c1fe6c9abf8e46b61", "pinned upstream Git blob");
assert.equal(blobHash(readFileSync(new URL("./LICENSE.upstream", import.meta.url))), "8abfa648cacb183fc72e9edde2e90c86b0b4921a", "pinned upstream license");
const {rawCrc32: handwrittenTs,crc32: boundedTs} = await import(pathToFileURL(resolve(stage, "handwritten.ts")));
const {rawCrc32: handwrittenJs,crc32: boundedJs} = await import(pathToFileURL(resolve(stage, "handwritten-js.mjs")));
const emittedJs = await import(pathToFileURL(resolve(stage, "generated/js/Kernel.mjs")));
const emittedTs = await import(pathToFileURL(resolve(stage, "generated/ts/Kernel.mts")));
const erasedTs = await import(pathToFileURL(resolve(stage, "generated/ts-erased/Kernel.mts")));
const variants = [
  ["handwritten-ts", handwrittenTs, boundedTs],
  ["handwritten-js", handwrittenJs, boundedJs],
  ["rescript-js", emittedJs.rawCrc32, emittedJs.crc32],
  ["rescript-ts", emittedTs.rawCrc32, emittedTs.crc32],
  ["rescript-erased-ts", erasedTs.rawCrc32, erasedTs.crc32],
];
function referenceResult(n, seed) {
  // Retain original byte generation, lookup table, function call, buffer
  // mutation and modulo; change only the two runtime parameters for small
  // cases. The unedited canonical case validates the original result.
  let source = reference;
  if (n !== 8388608 || seed !== 0) {
    source = source.replace("8 * 1024 * 1024", String(n))
      .replace("let seed: number = 123456789;", `let seed: number = ${123456789+seed};`);
    assert(source !== reference);
  }
  const result = spawnSync(process.execPath, ["--input-type=module", "-"], {
    input: stripTypeScriptTypes(source, {mode:"strip"}),
    encoding: "utf8", timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr);
  const match = result.stdout.trim().match(/^RESULT (\d+)$/);
  assert(match, result.stdout);
  return Number(match[1]);
}
const cases = [[1, 0], [100, 1], [100, 13], [1000, 42], [20000, 1023], [262144, 0], [262144, 42], [262144, 1023], [8388608, 0]];
let comparisons = 0;
const checked = [];
for (const [n, seed] of cases) {
  const expected = referenceResult(n, seed);
  if (n === 8388608 && seed === 0) assert.equal(expected, 62051195, "canonical upstream result");
  for (const [name, raw, bounded] of variants) {
    assert.equal(raw(n, seed), expected, `${name} raw n=${n} seed=${seed}`);
    comparisons += 2;
    assert.equal(bounded(n, seed), expected % 1000000007, `${name} bounded n=${n} seed=${seed}`);
  }
  checked.push({n,seed,raw:expected,bounded:expected%1000000007});
}

console.log(JSON.stringify({workload:"crc32", canonical:62051195, comparisons, cases:checked}));
