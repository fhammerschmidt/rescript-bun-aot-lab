import {cpSync, readFileSync, writeFileSync, mkdirSync, existsSync} from "node:fs";
import {resolve, join} from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";

const root=fileURLToPath(new URL("../../",import.meta.url));
const bench=join(root,"benchmarks");
const manifest=JSON.parse(readFileSync(join(bench,"macro/workloads.json"),"utf8"));
const name=process.argv[2], target=resolve(process.argv[3]||join(root,".work/macro",name||""));
assert(Object.hasOwn(manifest,name),"choose a macro workload");
assert(!existsSync(target),"macro staging directory must be fresh");
const dst=join(target,"benchmarks");
mkdirSync(dst,{recursive:true});
for(const p of ["calibration.mjs","generate.mjs","driver.mjs","prepare-current.sh","check-ts.sh","prepare-handwritten.mjs","run-current.sh","run.mjs","install-bun.sh","current-compiler.json","node","perry","porffor","scriptc","static-hermes","tsn"])cpSync(join(bench,p),join(dst,p),{recursive:true});
const src=join(bench,"macro",name);
for(const p of ["Kernel.res","handwritten.ts","handwritten-js.mjs"])cpSync(join(src,p),join(dst,p));
// Keep the existing engines, flags, correctness gates and statistics. The
// native drivers use literal workload lists, so substitute exactly one list.
const old='["numeric","records","variants","ast","tail","closures","states","options","collections","ui"]';
for(const file of ["driver.mjs","prepare-handwritten.mjs","perry/run.mjs","porffor/run.mjs","scriptc/run.mjs","static-hermes/run.mjs","tsn/run.mjs"]){
 const p=join(dst,file),text=readFileSync(p,"utf8");
 assert.equal(text.split(old).length,2,"unexpected workload list in "+file);
 writeFileSync(p,text.replace(old,JSON.stringify([name])));
}
const settings=manifest[name];
// Keep the correctness cases realistic for a macrobenchmark. These substitutions
// match only the explicit input lists (all other runner code is unchanged).
const numericChecks='[[1,0],[100,13],[1000,42],[20000,1023]]';
const stringChecks=JSON.stringify(JSON.parse(numericChecks).map(row=>row.map(String)));
for(const file of ["run.mjs","node/run.mjs","perry/run.mjs","porffor/run.mjs","scriptc/run.mjs","static-hermes/run.mjs","tsn/run.mjs"]){
 const p=join(dst,file),text=readFileSync(p,"utf8");
 const old=text.includes(numericChecks)?numericChecks:stringChecks;
 assert.equal(text.split(old).length,2,"unexpected check cases in "+file);
 const cases=old===numericChecks?settings.checks:settings.checks.map(row=>row.map(String));
 writeFileSync(p,text.replace(old,JSON.stringify(cases)));
}
const prep=join(dst,"prepare-handwritten.mjs"),oldPrep='[[0,0],[1,0],[100,13],[1000,42],[20000,1023],[17,511],[20000,73]]';
const preparation=readFileSync(prep,"utf8");
assert.equal(preparation.split(oldPrep).length,2,"unexpected preparation cases");
writeFileSync(prep,preparation.replace(oldPrep,JSON.stringify(settings.checks)).replace("JS is independently authored and preserves workload tasks, not representation or AST.","JS is the annotation-erased adapted upstream TypeScript body."));
const hermes=join(dst,"static-hermes/run.mjs");
writeFileSync(hermes,readFileSync(hermes,"utf8").replace("independently authored idiomatic JavaScript","annotation-erased adapted upstream TypeScript"));
const config={schemaVersion:1,...settings,sampleRuns:7,compileTrials:2,workloads:{[name]:{warmups:settings.warmups,repetitions:settings.repetitions}}};
writeFileSync(join(dst,"calibration.json"),JSON.stringify(config,null,2)+"\n");
const compiler=JSON.parse(readFileSync(join(dst,"current-compiler.json"),"utf8"));
compiler.protocol="macro-fixed-v2";
writeFileSync(join(dst,"current-compiler.json"),JSON.stringify(compiler,null,2)+"\n");
console.log(target);
