import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import vm from "node:vm";

const stage=resolve(process.argv[2],"benchmarks");
const reference=readFileSync(new URL("./upstream.js",import.meta.url),"utf8");
const blob=data=>createHash("sha1").update(`blob ${Buffer.byteLength(data)}\0`).update(data).digest("hex");
assert.equal(blob(reference),"674f6076c4b9a54059810b0856e89ae14651c872");
assert.equal(blob(readFileSync(new URL("./LICENSE.upstream",import.meta.url))),"c5f70d24673f1c6b5d3d08cf1c8eda524f671edb");
const paths=["handwritten.ts","handwritten-js.mjs","generated/js/Kernel.mjs","generated/ts/Kernel.mts","generated/ts-erased/Kernel.mts"];
const ports=await Promise.all(paths.map(p=>import(pathToFileURL(resolve(stage,p)))));
const cases=[[1,0],[4,13],[15,0],[15,42],[15,1023],[20,5]];
const checked=[];
let comparisons=0;
for(const [n,seed] of cases){
 const ctx=vm.createContext({});
 vm.runInContext(reference,ctx);
 if(n===15&&seed===0) {
  // Invoke the unmodified benchmark entry point, including its original frame-15 assertion.
  vm.runInContext("const benchmark = new Benchmark(); for(let i=0;i<15;i++) benchmark.runIteration()",ctx);
 } else {
  // Original update method; only initial UI injection countdown and frame count vary.
  vm.runInContext(`framesTillAddingPoints=${seed%6}; for(let i=0;i<${n};i++) solver.update()`,ctx);
 }
 const expected=Array.from(vm.runInContext("solver.getDens()",ctx));
 assert.equal(expected.length,16900);
 assert(expected.every(Number.isFinite));
 let original=0,hash=0;
 for(let i=0;i<expected.length;i++){
  const d=expected[i];
  if(i>=7000&&i<7100)original+=(d*10)|0;
  hash=(hash+((d*10000)|0)*(i+1))&0x1fffffff;
 }
 if(n===15&&seed===0)assert.equal(original,77);
 for(let i=0;i<ports.length;i++){
  const p=ports[i],actual=p.simulate(n,seed);
  assert.equal(actual.length,expected.length);
  for(let j=0;j<actual.length;j++)assert(actual[j]===expected[j],`${paths[i]} frame ${n} seed ${seed}, density cell ${j}: ${actual[j]} vs ${expected[j]}`);
  assert.equal(p.originalChecksum(actual),original,paths[i]);
  assert.equal(p.navier(n,seed),hash,paths[i]);
  comparisons+=expected.length+2;
 }
 checked.push({n,seed,original,hash});
}
console.log(JSON.stringify({workload:"navier",canonical:77,comparisons,cases:checked}));
