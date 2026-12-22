import {readFileSync, writeFileSync, existsSync} from "node:fs";
import {resolve, join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import {verifyTsnToolchain,tsnNativeLane} from "./verify-tsn.mjs";
import {verifyStdlibReceipt} from "./verify-stdlib.mjs";

const repo=fileURLToPath(new URL("../",import.meta.url));
const json=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const current=json(join(repo,"benchmarks/current-compiler.json"));
const workloads=json(join(repo,"benchmarks/macro/workloads.json"));
const engines={
 node:["handwritten-js-jit","handwritten-ts-jit","rescript-js-jit","rescript-ts-jit"],
 bun:["handwritten-ts-aot","handwritten-js-aot","rescript-js-aot","rescript-ts-aot","rescript-ts-erased-aot","handwritten-ts-jit","rescript-js-jit"],
 porffor:["handwritten-ts","handwritten-js","rescript-js","rescript-ts","rescript-ts-erased"],
 hermes:["handwritten-ts-typed-aot","handwritten-js-aot","rescript-js-aot","rescript-ts-typed-aot","rescript-ts-erased-js-aot"],
 perry:["handwritten-ts","handwritten-js","rescript-js","rescript-ts","rescript-ts-erased"],
 scriptc:["handwritten-ts","handwritten-js","rescript-js","rescript-ts","rescript-ts-erased"],
 tsn:["handwritten-ts","handwritten-js","rescript-js","rescript-ts","rescript-ts-erased"]
};
const stats=xs=>{const s=xs.slice().sort((a,b)=>a-b),mid=Math.floor(s.length/2);return s.length?{median:s.length%2?s[mid]:(s[mid-1]+s[mid])/2,p95:s[Math.ceil(s.length*.95)-1]}:null};
const positive=n=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function summarize(name,root,runURL){
 const expected=workloads[name],b=join(root,"benchmarks");
 const receipt=json(join(b,"generated/receipt.json")),config=json(join(b,"calibration.json"));
 assert.equal(receipt.commit,current.commit,"wrong compiler pin");
 assert(["macro-fixed-v1","macro-fixed-v2","macro-fixed-v3"].includes(receipt.protocol),"unsupported macro protocol");
 const stdlib=receipt.protocol==="macro-fixed-v3";
 const sevenEngine=stdlib||receipt.protocol==="macro-fixed-v2";
 const buildProvenance=stdlib?verifyStdlibReceipt(receipt):{};
 assert.equal(receipt.calibrationSha256,sha(join(b,"calibration.json")));
 assert.deepEqual(receipt.calibration,config);
 assert.deepEqual(config,{schemaVersion:1,...expected,sampleRuns:7,compileTrials:2,workloads:{[name]:{warmups:expected.warmups,repetitions:expected.repetitions}}});
 assert.equal(receipt.source,sha(join(repo,"benchmarks/macro",name,"Kernel.res")),"wrong ReScript source");
 const sources=["Kernel.res","handwritten.ts","handwritten-js.mjs",name==="navier"?"upstream.js":"upstream.ts","verify.mjs","LICENSE.upstream","provenance.json"];
 assert.deepEqual(receipt.macro,Object.fromEntries(sources.map(p=>[p,sha(join(repo,"benchmarks/macro",name,p))])),"macro source changed");
 assert.equal(receipt.upstreamVerification,sha(join(b,"generated/upstream-verification.json")));
 const verification=json(join(b,"generated/upstream-verification.json"));
 assert.equal(verification.workload,name);
 assert(verification.comparisons>0&&Number.isFinite(verification.canonical),"upstream verification missing");
 for(const [kind,path] of [["js","js/Kernel.mjs"],["ts","ts/Kernel.mts"],["erased","ts-erased/Kernel.mts"]])assert.equal(receipt[kind],sha(join(b,"generated",path)));
 assert(receipt.runner?.cpu && receipt.runner?.runId && receipt.runner?.os);
 assert.equal(String(receipt.runner.runId),runURL.split("/").at(-1),"runner provenance mismatch");
 const ref=new Map(),output={};
 for(const [engine,lanes] of Object.entries(engines)){
  const dir=join(root,".work/current",engine);
  if(engine==="tsn"&&!sevenEngine&&!existsSync(join(dir,"exit-code"))){
   output[engine]={version:null,exitCode:null,pipelines:Object.fromEntries(lanes.map(lane=>[lane,{correct:false,reason:"Not measured in this historical artifact"}]))};
   continue;
  }
  if(engine==="tsn")assert(sevenEngine,"TSN results require a seven-engine receipt");
  assert(existsSync(join(dir,"exit-code")),engine+": not attempted");
  const exitCode=Number(readFileSync(join(dir,"exit-code"),"utf8").trim());
  const r=existsSync(join(dir,"results.json"))?json(join(dir,"results.json")):null;
  if(engine==="tsn")verifyTsnToolchain(r);
  if(r){
   for(const k of ["cpu","logical","os","arch"])assert.equal(r.hardware[k],receipt.runner[k],engine+": distinct runner");
   assert.equal(Number(r.settings.n),expected.n);
   assert.equal(Number(r.settings.runs),config.sampleRuns);
   assert.deepEqual(r.settings.schedule,config.workloads);
   assert.equal(r.settings.calibration.mode,"fixed");
   if(engine!=="node")assert.equal(r.settings.compileTrials,config.compileTrials);
  }
  const pipelines={};
  for(const lane of lanes){
   const q=r?.pipelines?.[lane],raw=(r?.raw||[]).filter(s=>s.pipeline===lane);
   const valid=q?.correctness?.same===true&&q.summary?.count===config.sampleRuns&&raw.length===config.sampleRuns&&new Set(raw.map(s=>s.run)).size===config.sampleRuns&&raw.every(s=>s.measuredChecksumsMatch===true);
   const routed=engine==="tsn"?tsnNativeLane(q,lane,receipt):engine!=="perry"||q?.routing?.some(line=>/\b2 native\b.*\b0 JavaScript\b/i.test(line));
   if(!valid||!routed){
    const failure=(r?.errors||[]).find(e=>e.name===lane);
    pipelines[lane]={correct:false,reason:!r?"Engine setup/run failed":!routed&&valid?"Native routing not verified":failure?.phase==="compile-or-correctness"||!q?.correctness?.same?"Compilation or correctness check failed":"Incomplete or invalid timing samples"};
    continue;
   }
   for(const s of raw){
    assert.equal(Number(s.n),expected.n);
    assert(Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=1023);
    assert.equal(s.rows.length,1);
    const row=s.rows[0];
    assert.equal(row.name,name);
    assert.equal(row.warmups,expected.warmups);
    assert.equal(row.repetitions,expected.repetitions);
    const rate=expected.n*expected.repetitions/row.elapsedMs*1000;
    assert(positive(rate)&&positive(row.throughputUnitsPerSec)&&Math.abs(rate-row.throughputUnitsPerSec)<=rate*1e-8);
    assert(Number.isFinite(row.checksum)&&Number.isFinite(row.expected));
    if(ref.has(s.seed))assert(same(ref.get(s.seed),[row.expected,row.checksum]),"same input gave different results");
    else ref.set(s.seed,[row.expected,row.checksum]);
   }
   const intervals=raw.map(s=>s.rows[0].elapsedMs/expected.repetitions);
   pipelines[lane]={correct:true,throughput:stats(raw.map(s=>s.rows[0].throughputUnitsPerSec)),invocationMs:stats(intervals),compileMs:q.summary.compileMs??null,maxRSSKiB:q.summary.maxRSSKiB??null,executableBytes:q.executableBytes??null};
  }
  if(engine==="tsn")assert(Object.values(pipelines).some(p=>p.correct),"TSN: no verified native pipeline");
  output[engine]={version:r?.node||r?.bun||r?.version||r?.compilerVersion||r?.upstream||null,exitCode,pipelines};
 }
 // An unsupported experimental AOT lane is a result, not a workflow error.
 // But both JS/TS and emitted forms must execute correctly in Node.
 assert(Object.values(output.node.pipelines).every(p=>p.correct),"Node control failed");
 return {name,commit:receipt.commit,protocol:receipt.protocol,...buildProvenance,runURL,hardware:receipt.runner,n:expected.n,unit:expected.unit,warmups:expected.warmups,repetitions:expected.repetitions,runs:config.sampleRuns,compileTrials:config.compileTrials,engines:output};
}
const [mode,arg1,arg2,arg3]=process.argv.slice(2);
if(mode==="--validate"){
 assert(Object.hasOwn(workloads,arg1));
 const result=summarize(arg1,resolve(arg2),arg3);
 console.log(JSON.stringify({name:arg1,verified:Object.fromEntries(Object.entries(result.engines).map(([k,v])=>[k,Object.values(v.pipelines).filter(p=>p.correct).length]))}));
}else{
 assert(["--publish","--publish-jetstream"].includes(mode),"usage: --validate <workload> <artifact-root> <run-url> | --publish | --publish-jetstream <artifact-root> <run-url>");
 const root=resolve(arg1),runURL=arg2;
 const jetstream=mode==="--publish-jetstream";
 const result=Object.keys(workloads).filter(name=>jetstream?name==="navier":name!=="navier").map(name=>summarize(name,join(root,"macro-"+name),runURL));
 assert(result.every(w=>w.protocol===result[0].protocol),"Do not mix macro protocols");
 if(result[0].protocol==="macro-fixed-v3")for(const w of result)for(const key of ["buildMode","runtimePackage","runtimeVersion"])assert.equal(w[key],result[0][key],"Different ReScript runtimes across macro workloads");
 writeFileSync(join(repo,jetstream?"docs/jetstream/data.json":"docs/macro/data.json"),JSON.stringify({status:"complete",workloads:result})+"\n");
}
