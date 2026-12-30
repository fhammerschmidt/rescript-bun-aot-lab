import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {lanes,platforms,validateRows} from "../benchmarks/tooling/paired-utils.mjs";
const pins=JSON.parse(readFileSync(new URL("../benchmarks/tooling/paired-pins.json",import.meta.url)));
const [file,runURL,output]=process.argv.slice(2);
const r=JSON.parse(readFileSync(resolve(file)));
assert.equal(r.schema,3);assert.equal(r.complete,true);assert.equal(r.smoke,false);
assert.deepEqual(r.pins,pins);assert.equal(r.samples,pins.samples);
assert.equal(r.runId,runURL.split("/").at(-1));
assert(r.hardware.cpu&&r.hardware.logical>0&&r.hardware.os==="linux"&&r.hardware.arch==="x64");
assert.equal(r.versions.outerNode,"v"+pins.node);
assert.deepEqual(r.scopes,pins.expectedScopes);
assert.equal(r.emittedProduction.count,pins.port.emittedJS);
assert.match(r.emittedProduction.sha256,/^[a-f0-9]{64}$/);
for(const lane of lanes){
  const v=r.versions[lane], scope=r.scopes[lane];
  assert.equal(v.node,"v"+pins.projectNode);assert.equal(v.pnpm,pins.pnpm);
  assert.equal(v.ts7,"Version "+pins.typescript);assert.equal(v.prettier,pins.prettier);
  if(lane==="port")assert(v.rescript.includes(pins.port.compilerVersion));
  for(const p of platforms){
    const s=scope.platforms[p];assert(s.realRoots>=s.productionRoots&&s.productionRoots>0&&s.productionProgram>0);
    for(const mode of ["real","production"])assert.equal(r.controls.filter(c=>c.lane===lane&&c.kind==="ts-"+mode+"-"+p&&c.detected&&c.status!==0).length,1);
  }
  for(const i of Array.from({length:pins.samples},(_,i)=>i)){
    for(const name of lane==="port"?["prettier","rescript"]:["prettier"])
      assert.equal(r.controls.filter(c=>c.lane===lane&&c.kind==="format-"+name+"-"+i&&c.detected&&c.status!==0).length,1);
    const write=r.raw.find(x=>x.lane===lane&&x.metric==="format-write"&&x.sample===i);
    const total=scope.authored.typescript+scope.authored.declarations+scope.authored.rescript+scope.authored.interfaces;
    assert.equal(write.inputFiles,total);assert.equal(write.changedFiles,total);
  }
}
for(const kind of ["leaf","shared"])assert.equal(r.controls.filter(c=>c.lane==="port"&&c.kind==="rescript-"+kind&&c.detected&&c.status!==0).length,1);
const series=validateRows(r,pins.samples);
writeFileSync(output??new URL("./tooling/paired-data.json",import.meta.url),JSON.stringify({status:"complete",schema:3,pins,hardware:r.hardware,versions:r.versions,scopes:r.scopes,emittedProduction:r.emittedProduction,samples:r.samples,series,runURL})+"\n");
