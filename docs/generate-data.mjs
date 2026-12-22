import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyTsnToolchain,tsnNativeLane} from './verify-tsn.mjs';
import {verifyStdlibReceipt} from './verify-stdlib.mjs';
const root=new URL('../',import.meta.url), read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const target=await read('benchmarks/current-compiler.json');
const provenance=await read('benchmarks/baseline-provenance.json');
const workloadKeys=['numeric','records','variants','ast','tail','closures','states','options','collections','ui'];
const specs=[
 ['bun','Bun',['handwritten-ts-aot','handwritten-js-aot','rescript-js-aot','rescript-ts-aot','rescript-ts-erased-aot','handwritten-ts-jit','rescript-js-jit']],
 ['porffor','Porffor',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['hermes','Static Hermes',['handwritten-ts-typed-aot','handwritten-js-aot','rescript-js-aot','rescript-ts-typed-aot','rescript-ts-erased-js-aot']],
 ['perry','Perry',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['scriptc','scriptc',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['tsn','TSN',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['node','Node.js',['handwritten-js-jit','handwritten-ts-jit','rescript-js-jit','rescript-ts-jit']]
];
const pending=process.argv[2]==='--pending', inputRoot=process.argv[2];
const runURL=process.argv[3]||'https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/workflows/current.yml';
assert(pending||inputRoot,'usage: node docs/generate-data.mjs --pending | <artifact directory> <actions run URL>');
let commonReceipt;
const sharedReceipt = pending ? null : await readFile(path.join(inputRoot,'benchmarks/generated/receipt.json'),'utf8').then(JSON.parse, e=>{if(e.code==='ENOENT')return null;throw e;});
const sameRunner = Boolean(sharedReceipt);
const stdlib=sharedReceipt?.protocol==='same-runner-calibrated-v4';
const sevenEngine=stdlib||sharedReceipt?.protocol==='same-runner-calibrated-v3';
let buildProvenance={};
const calibrated=sevenEngine||sharedReceipt?.protocol==='same-runner-calibrated-v2';
if(sameRunner){
 assert(['same-runner-v1','same-runner-calibrated-v2','same-runner-calibrated-v3','same-runner-calibrated-v4'].includes(sharedReceipt.protocol),'unrecognized same-runner protocol');
 assert(sharedReceipt.runner?.runId && sharedReceipt.runner?.job && sharedReceipt.runner?.cpu,'shared artifact lacks runner provenance');
 if(stdlib){
  buildProvenance=verifyStdlibReceipt(sharedReceipt);
  const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
  assert.equal(sharedReceipt.source,await hash(new URL('benchmarks/Kernel.res',root)),'wrong current ReScript source');
  for(const [kind,file] of [['js','js/Kernel.mjs'],['ts','ts/Kernel.mts'],['erased','ts-erased/Kernel.mts']])assert.equal(sharedReceipt[kind],await hash(path.join(inputRoot,'benchmarks/generated',file)),kind+': emitted artifact hash mismatch');
 }
 if(calibrated){
  const manifest=await readFile(path.join(inputRoot,'benchmarks/calibration.json'),'utf8');
  assert.equal(createHash('sha256').update(manifest).digest('hex'),sharedReceipt.calibrationSha256,'calibration manifest hash mismatch');
  assert.deepEqual(JSON.parse(manifest),sharedReceipt.calibration,'calibration manifest differs from receipt');
 }
}

const scans=[], checksumsByInput=new Map();
for(const [id,engine,lanes] of specs){
 const placeholder={engine,short:engine,title:engine,commit:target.commit,version:null,status:'pending',url:runURL,pipelines:{},note:'Waiting for the current compiler benchmark.'};
 if(pending){scans.push(placeholder);continue;}
 const dir=path.join(inputRoot,id);
 const rawPath=sameRunner?path.join(inputRoot,'.work/current',id,'results.json'):path.join(dir,'.work/current/results.json');
 const raw=await readFile(rawPath,'utf8').catch(e=>{if(e.code==='ENOENT'&&((id==='node'&&!calibrated)||(id==='tsn'&&!sevenEngine)))return null;throw e;});
 if(id==='tsn'&&raw!==null)assert(sevenEngine,'TSN results require a seven-engine receipt');
 if(raw===null){scans.push({...placeholder,note:engine+' was not measured in this historical artifact. No values are inferred from other engines.'});continue;}
 // GitHub artifact extraction preserves the repository-relative paths.
 const receipt=sharedReceipt??JSON.parse(await readFile(path.join(dir,'benchmarks/generated/receipt.json'),'utf8'));
 assert.equal(receipt.commit,target.commit,`${id}: wrong emitter revision`);
 for(const field of ['commit','compiler','rootPackage','platformPackage','source','js','ts','erased']){
   assert(typeof receipt[field]==='string'&&receipt[field].length>=40,`${id}: missing receipt ${field}`);
   if(commonReceipt)assert.equal(receipt[field],commonReceipt[field],`${id}: different generated input ${field}`);
 }
 commonReceipt??=receipt;
 const r=JSON.parse(raw);
 if(id==='tsn')verifyTsnToolchain(r);
 if(sameRunner)for(const key of ['cpu','logical','os','arch'])assert.equal(r.hardware[key],receipt.runner[key],`${id}: runner hardware mismatch (${key})`);
 if(calibrated){
  assert.equal(r.settings.calibration?.mode,'calibrated',`${id}: uncalibrated samples cannot enter calibrated headline`);
  assert.equal(String(r.settings.calibration.sourceRun),String(sharedReceipt.calibration.sourceRun),`${id}: calibration source mismatch`);
  assert.equal(r.settings.calibration.targetMs,sharedReceipt.calibration.targetMs,`${id}: calibration target mismatch`);
  assert.equal(Number(r.settings.n),Number(sharedReceipt.calibration.n),`${id}: calibration workload size mismatch`);
  assert.equal(r.settings.runs,sharedReceipt.calibration.sampleRuns,`${id}: unexpected sample count`);
  if(id!=='node')assert.equal(r.settings.compileTrials,sharedReceipt.calibration.compileTrials,`${id}: unexpected compile trial count`);
  assert.deepEqual(Object.keys(r.settings.schedule??{}).sort(),[...workloadKeys].sort(),`${id}: wrong workload schedule`);
  for(const [key,entry] of Object.entries(r.settings.schedule)){
   assert(Number.isInteger(entry.warmups)&&entry.warmups>=0&&Number.isInteger(entry.repetitions)&&entry.repetitions>0,`${id}: invalid workload schedule ${key}`);
   const expected=sharedReceipt.calibration.workloads?.[key];
   assert.deepEqual(entry,{warmups:expected?.warmups,repetitions:expected?.repetitions},`${id}: schedule differs from receipt for ${key}`);
  }
  for(const sample of r.raw??[]){
   if(!sample.measuredChecksumsMatch)continue;
   assert.equal(sample.rows?.length,workloadKeys.length,`${id}: measured row count mismatch`);
   assert.deepEqual(sample.rows.map(row=>row.name).sort(),[...workloadKeys].sort(),`${id}: measured workload names differ`);
   assert.equal(Number(sample.n),Number(sharedReceipt.calibration.n),`${id}: measured input size differs`);
   assert(Number.isInteger(sample.seed)&&sample.seed>=0&&sample.seed<=1023,`${id}: invalid runtime seed`);
   for(const row of sample.rows){
    assert.deepEqual({warmups:row.warmups,repetitions:row.repetitions},r.settings.schedule[row.name],`${id}: measured schedule differs for ${row.name}`);
    const rate=Number(sample.n)*row.repetitions/row.elapsedMs*1000;
    assert(Number.isFinite(rate)&&rate>0&&Number.isFinite(row.throughputUnitsPerSec)&&Math.abs(rate-row.throughputUnitsPerSec)<=rate*1e-8,`${id}: measured throughput mismatch for ${row.name}`);
    assert(Number.isFinite(row.checksum),`${id}: invalid checksum`);
    const key=sample.seed+":"+row.name;
    if(checksumsByInput.has(key))assert.equal(row.checksum,checksumsByInput.get(key),`${id}: same seed/workload produced a different checksum`);
    else checksumsByInput.set(key,row.checksum);
   }
  }
 }
 const pipelines={};
 for(const lane of lanes){
  const q=r.pipelines[lane],samples=(r.raw||[]).filter(s=>s.pipeline===lane);
  const valid=q?.correctness?.same===true&&q.summary?.count===r.settings.runs&&samples.length===r.settings.runs&&samples.every(s=>s.measuredChecksumsMatch===true)&&workloadKeys.every(k=>Number.isFinite(q.summary.throughput?.[k]?.median)&&q.summary.throughput[k].median>0&&Number.isFinite(q.summary.throughput[k].p95));
  const nativeRoute=id==='tsn'?tsnNativeLane(q,lane,receipt):id!=='perry'||q?.routing?.some(line=>/\b2 native\b.*\b0 JavaScript\b/i.test(line));
  if(valid&&nativeRoute){
    const {throughput,compileMs,startupMs,readyMs,processWallMs,maxRSSKiB}=q.summary;
    pipelines[lane]={executableBytes:q.executableBytes??null,summary:{throughput,compileMs,startupMs,readyMs,processWallMs,maxRSSKiB},correct:true};
  }else{
    const failure=(r.errors||[]).find(e=>e.name===lane);
    const reason=failure?.phase==='compile-or-correctness'||!q?.correctness?'Compilation or correctness check failed':!nativeRoute?'Native routing not verified':'Incomplete or invalid timing samples';
    pipelines[lane]={executableBytes:null,summary:{throughput:{}},correct:false,reason};
  }
 }
 assert(Object.values(pipelines).some(p=>p.correct),`${id}: no verified pipeline; don't replace current results with a broken run`);
 scans.push({...placeholder,status:'complete',sameRunner,protocol:sharedReceipt?.protocol??null,...buildProvenance,version:id==='node'?r.node:r.bun||r.version||r.compilerVersion||r.upstream,title:engine,hardware:r.hardware,settings:r.settings,date:r.date,pipelines,note:id==='node'?'Node.js / V8 JIT baseline; TypeScript runs with annotations stripped, not type-informed AOT. No standalone executable.':id==='hermes'?'Stock typed mode is measured directly; unsupported typed inputs are marked unavailable. Startup is time to stdout marker.': sameRunner?'Only correctness-verified samples from the shared runner.':'Only correctness-verified samples from this host. Compare within this engine, not across different machines.'});
}
await writeFile(new URL('data.js',import.meta.url),'// Generated by docs/generate-data.mjs. Only the current benchmark is published.\nwindow.LAB_PROVENANCE = '+JSON.stringify(provenance)+';\nwindow.LAB_RUNS = '+JSON.stringify(scans)+';\n');
