import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url), read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const target=await read('benchmarks/current-compiler.json');
const provenance=await read('benchmarks/baseline-provenance.json');
const workloadKeys=['numeric','records','variants','ast','tail','closures','states','options','collections','ui'];
const specs=[
 ['bun','Bun',['handwritten-ts-aot','handwritten-js-aot','rescript-js-aot','rescript-ts-aot','rescript-ts-erased-aot','handwritten-ts-jit','rescript-js-jit']],
 ['porffor','Porffor',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['hermes','Static Hermes',['handwritten-ts-typed-aot','handwritten-js-aot','rescript-js-aot','rescript-ts-typed-aot','rescript-ts-erased-js-aot']],
 ['perry','Perry',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']],
 ['scriptc','scriptc',['handwritten-ts','handwritten-js','rescript-js','rescript-ts','rescript-ts-erased']]
];
const pending=process.argv[2]==='--pending', inputRoot=process.argv[2];
const runURL=process.argv[3]||'https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/workflows/current.yml';
assert(pending||inputRoot,'usage: node docs/generate-data.mjs --pending | <artifact directory> <actions run URL>');
let commonReceipt;
const sharedReceipt = pending ? null : await readFile(path.join(inputRoot,'benchmarks/generated/receipt.json'),'utf8').then(JSON.parse, e=>{if(e.code==='ENOENT')return null;throw e;});
const sameRunner = Boolean(sharedReceipt);
if(sameRunner){
 assert.equal(sharedReceipt.protocol,'same-runner-v1');
 assert(sharedReceipt.runner?.runId && sharedReceipt.runner?.job && sharedReceipt.runner?.cpu,'shared artifact lacks runner provenance');
}

const scans=[];
for(const [id,engine,lanes] of specs){
 const placeholder={engine,short:engine,title:engine,commit:target.commit,version:null,status:'pending',url:runURL,pipelines:{},note:'Waiting for the current compiler benchmark.'};
 if(pending){scans.push(placeholder);continue;}
 const dir=path.join(inputRoot,id);
 // GitHub artifact extraction preserves the repository-relative paths.
 const receipt=sharedReceipt??JSON.parse(await readFile(path.join(dir,'benchmarks/generated/receipt.json'),'utf8'));
 assert.equal(receipt.commit,target.commit,`${id}: wrong emitter revision`);
 for(const field of ['commit','compiler','rootPackage','platformPackage','source','js','ts','erased']){
   assert(typeof receipt[field]==='string'&&receipt[field].length>=40,`${id}: missing receipt ${field}`);
   if(commonReceipt)assert.equal(receipt[field],commonReceipt[field],`${id}: different generated input ${field}`);
 }
 commonReceipt??=receipt;
 const r=JSON.parse(await readFile(sameRunner?path.join(inputRoot,'.work/current',id,'results.json'):path.join(dir,'.work/current/results.json'),'utf8'));
 if(sameRunner)for(const key of ['cpu','logical','os','arch'])assert.equal(r.hardware[key],receipt.runner[key],`${id}: runner hardware mismatch (${key})`);
 const pipelines={};
 for(const lane of lanes){
  const q=r.pipelines[lane],samples=(r.raw||[]).filter(s=>s.pipeline===lane);
  const valid=q?.correctness?.same===true&&q.summary?.count===r.settings.runs&&samples.length===r.settings.runs&&samples.every(s=>s.measuredChecksumsMatch===true)&&workloadKeys.every(k=>Number.isFinite(q.summary.throughput?.[k]?.median)&&q.summary.throughput[k].median>0&&Number.isFinite(q.summary.throughput[k].p95));
  const nativeRoute=id!=='perry'||q?.routing?.some(line=>/\b2 native\b.*\b0 JavaScript\b/i.test(line));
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
 scans.push({...placeholder,status:'complete',sameRunner,version:r.bun||r.version||r.compilerVersion||r.upstream,title:engine,hardware:r.hardware,settings:r.settings,date:r.date,pipelines,note:id==='hermes'?'Stock typed mode is measured directly; unsupported typed inputs are marked unavailable. Startup is time to stdout marker.': sameRunner?'Only correctness-verified samples from the shared runner.':'Only correctness-verified samples from this host. Compare within this engine, not across different machines.'});
}
await writeFile(new URL('data.js',import.meta.url),'// Generated by docs/generate-data.mjs. Only the current benchmark is published.\nwindow.LAB_PROVENANCE = '+JSON.stringify(provenance)+';\nwindow.LAB_RUNS = '+JSON.stringify(scans)+';\n');
