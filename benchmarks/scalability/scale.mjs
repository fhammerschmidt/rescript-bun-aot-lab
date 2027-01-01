#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {packedWorkload} from './packed.mjs';

const TOOLCHAIN = fileURLToPath(new URL('./node_modules',import.meta.url));
const OUT = path.resolve(process.env.OUT ?? 'scale-output-'+new Date().toISOString().replaceAll(':','-'));
const PACKING = process.env.PACKING === undefined ? null : Number(process.env.PACKING);
const SIZES = (process.env.SIZES ?? (PACKING === null ? '28,280,2800' : '280,2800')).split(',').map(Number);
const SAMPLES = Number(process.env.SAMPLES ?? 4);
const rs = path.join(TOOLCHAIN,'rescript/cli/rescript.js');
const ts = path.join(TOOLCHAIN, 'typescript/bin/tsc');
const rsPlatform = '@rescript/'+process.platform+'-'+process.arch;
const tsPlatform = '@typescript/typescript-'+process.platform+'-'+process.arch;
assert(SIZES.length>0 && new Set(SIZES).size===SIZES.length && SIZES.every(n=>Number.isSafeInteger(n)&&n>=2&&n<=9999),'SIZES must be unique integers, 2–9999');
assert(Number.isSafeInteger(SAMPLES)&&SAMPLES>=1,'SAMPLES must be a positive integer');
assert(PACKING===null || (Number.isSafeInteger(PACKING)&&PACKING>=Math.max(...SIZES)&&PACKING<=9999),'PACKING must be an integer >= largest SIZES value and <=9999');
assert(!fs.existsSync(OUT),'Use a new OUT directory');
const version = p => JSON.parse(fs.readFileSync(path.join(TOOLCHAIN,p,'package.json'),'utf8')).version;
const command = (cwd,lane) => lane === 'rs' ? [rs,'build'] :
  [ts,'--project','tsconfig.json','--pretty','false','--incremental','--tsBuildInfoFile','.tsbuildinfo',...(lane==='ts-emit'?['--noEmit','false','--allowImportingTsExtensions','false','--rewriteRelativeImportExtensions','true','--noEmitOnError','true','--rootDir','src','--outDir','dist']:['--noEmit'])];
const run = (cwd,args,{negative=false}={}) => {
  const started=performance.now();
  const p=spawnSync(process.execPath,args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024});
  const ms=performance.now()-started;
  if (negative) assert(p.status!==0, 'expected a failing type check');
  else if(p.status!==0) throw new Error(JSON.stringify({cwd,args,status:p.status,error:p.error?.message,stdout:p.stdout,stderr:p.stderr}));
  return {ms,status:p.status,stdout:p.stdout,stderr:p.stderr};
};
const json=(p,value)=>fs.writeFileSync(p,JSON.stringify(value,null,2)+'\n');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const name=i=>'M'+String(i).padStart(4,'0');
const parents=i=>i===1?[]:[...new Set([Math.floor(i/2),Math.floor(i/3)].filter(x=>x>=1))];
const rsShared= `type item = {id: int, label: string, weight: int}
type decision = Add(int) | Keep | Rename(string)
let apply = (value: item, decision: decision): item =>
  switch decision {
  | Add(n) => {...value, weight: value.weight + n}
  | Keep => value
  | Rename(label) => {...value, label}
  }
`;
const tsShared= `export type Item = {id: number; label: string; weight: number};
export type Decision = {tag: "Add"; value: number} | {tag: "Keep"} | {tag: "Rename"; value: string};
export function apply(value: Item, decision: Decision): Item {
  switch (decision.tag) {
    case "Add": return {...value, weight: value.weight + decision.value};
    case "Keep": return value;
    case "Rename": return {...value, label: decision.value};
  }
}
`;
const rsModule=i=>`type snapshot = {item: Shared.item, total: int}
let score = (value: int): int => value + ${i}
let evaluate = (input: Shared.item): snapshot => {
  let decision = if input.weight > ${i} {Shared.Add(${i})} else {Shared.Keep}
  let item = Shared.apply(input, decision)
  let total = score(item.weight)${parents(i).map(n=>' + '+name(n)+'.score(input.id)').join('')} + 1
  {item, total}
}
`;
const tsModule=i=>`import * as Shared from "./Shared.ts";
${parents(i).map(n=>'import * as '+name(n)+' from "./'+name(n)+'.ts";').join('\n')}
export type Snapshot = {item: Shared.Item; total: number};
export const score = (value: number): number => value + ${i};
export const evaluate = (input: Shared.Item): Snapshot => {
  const decision: Shared.Decision = input.weight > ${i} ? {tag: "Add", value: ${i}} : {tag: "Keep"};
  const item = Shared.apply(input, decision);
  const total = score(item.weight)${parents(i).map(n=>' + '+name(n)+'.score(input.id)').join('')} + 1;
  return {item, total};
};
`;
function files(dir, suffix, subdir='src') {return fs.readdirSync(path.join(dir,subdir)).filter(x=>x.endsWith(suffix)).sort().map(x=>path.join(dir,subdir,x));}
function fingerprint(dir,suffix,subdir='src'){
  const paths=files(dir,suffix,subdir),h=createHash('sha256');let bytes=0;
  for(const p of paths){const b=fs.readFileSync(p);h.update(path.basename(p)+'\0');h.update(b);bytes+=b.length;}
  return {count:paths.length,bytes,sha256:h.digest('hex')};
}
function generate(n,lane){
  const dir=path.join(OUT,'n'+n,lane);
  assert(!fs.existsSync(dir),'output directory already exists: '+dir);
  fs.mkdirSync(path.join(dir,'src'),{recursive:true});
  // Scope auto-discovered ambient declarations off in TS. ReScript uses the
  // same installed, matching standard library as the main product benchmark.
  fs.symlinkSync(TOOLCHAIN,path.join(dir,'node_modules'),'dir');
  json(path.join(dir,'package.json'),{name:'scale-'+lane+'-'+n,type:'module',dependencies:{rescript:'13.0.0-alpha.8','@rescript/runtime':'13.0.0-alpha.8'}});
  if(lane==='rs') json(path.join(dir,'rescript.json'),{name:'scale-rs-'+n,sources:['src'],'package-specs':{module:'esmodule','in-source':true},suffix:'.res.mjs'});
  else json(path.join(dir,'tsconfig.json'),{compilerOptions:{target:'ES2022',module:'NodeNext',moduleResolution:'NodeNext',strict:true,allowImportingTsExtensions:true,types:[],skipLibCheck:false,noEmit:true,incremental:true},include:['src/*.ts']});
  const suffix=lane==='rs'?'.res':'.ts';
  fs.writeFileSync(path.join(dir,'src','Shared'+suffix),lane==='rs'?rsShared:tsShared);
  const packed=PACKING===null?null:packedWorkload(n,PACKING,lane,parents,name);
  if(packed)for(const [module,contents] of packed.sources)fs.writeFileSync(path.join(dir,'src',module+suffix),contents);
  else for(let i=1;i<n;i++)fs.writeFileSync(path.join(dir,'src',name(i)+suffix),lane==='rs'?rsModule(i):tsModule(i));
  const graph=Array.from({length:n-1},(_,x)=>[x+1,packed?packed.imports.get(name(x+1)).filter(m=>m!=='Shared').map(m=>Number(m.slice(1))):parents(x+1)]);
  const depth=Array(n).fill(0);
  for(const [i,p] of graph)depth[i]=1+Math.max(0,...p.map(x=>depth[x]));
  const fanout=Array(n).fill(0);
  for(const [,p] of graph){fanout[0]++;for(const a of p)fanout[a]++;}
  // Exercise every module / every dependency in both checked implementations.
  const runner=`const rows=[];
for(let i=1;i<${n};i++){
  const m=await import('./${lane==='ts-emit'?'dist':'src'}/M'+String(i).padStart(4,'0')+'${lane==='rs'?'.res.mjs':lane==='ts-emit'?'.js':'.ts'}');
  for(const weight of [0,${n}+7]){
    const input={id:i%13,label:'value-'+i,weight};
    const row=m.evaluate(input);
    rows.push([row.item.id,row.item.label,row.item.weight,row.total]);
  }
}
console.log(JSON.stringify(rows));
`;
  fs.writeFileSync(path.join(dir,'verify.mjs'),packed?.verify??runner);
  return {dir,lane,suffix,source:fingerprint(dir,suffix),imports:packed?.imports,graph:{modules:n,edges:n-1+graph.reduce((s,[,p])=>s+p.length,0),maxDepth:Math.max(...depth),maxFanout:Math.max(...fanout),leafDependents:fanout[n-1],...(packed?{logicalModules:PACKING,logicalEdges:packed.logicalEdges,minUnitsPerFile:Math.min(...packed.groupSizes),maxUnitsPerFile:Math.max(...packed.groupSizes)}:{})}};
}
function compile(p,opts) {return run(p.dir,command(p.dir,p.lane),opts);}
function clean(p){if(p.lane==='rs'){fs.rmSync(path.join(p.dir,'lib'),{recursive:true,force:true});for(const f of files(p.dir,'.res.mjs'))fs.unlinkSync(f);}else {fs.rmSync(path.join(p.dir,'.tsbuildinfo'),{force:true});if(p.lane==='ts-emit')fs.rmSync(path.join(p.dir,'dist'),{recursive:true,force:true});}}
function runtime(p){return digest(run(p.dir,['verify.mjs']).stdout);}
function expected(n,leaf=false){
  const rows=[];for(let i=1;i<n;i++)for(const weight of [0,n+7]){let w=weight>i?weight+i:weight;rows.push([i%13,'value-'+i,w,w+i+parents(i).reduce((s,p)=>s+i%13+p,0)+1+(leaf&&i===n-1?1:0)]);}
  return digest(JSON.stringify(rows)+'\n');
}
function sourceFile(p,id){return path.join(p.dir,'src',id+p.suffix);}
function edit(p,id,transform,action){
  const file=sourceFile(p,id);const previous=fs.readFileSync(file,'utf8');
  const next=transform(previous);assert.notEqual(next,previous);
  fs.writeFileSync(file,next);
  try{return action();}finally{fs.writeFileSync(file,previous);}
}
function check(p,reference){assert.equal(runtime(p),reference);}
function outputHash(p){return p.lane==='rs'?fingerprint(p.dir,'.res.mjs'):p.lane==='ts-emit'?fingerprint(p.dir,'.js','dist'):null;}
function verifyImportGraph(p,n){
  const subdir=p.lane==='ts-emit'?'dist':'src';
  const ext=p.lane==='rs'?'.res.mjs':p.lane==='ts-emit'?'.js':'.ts';
  for(let i=1;i<n;i++){
    const source=fs.readFileSync(path.join(p.dir,subdir,name(i)+ext),'utf8');
    const actual=[...source.matchAll(/from "\.\/([A-Za-z0-9]+)(?:\.res)?\.(?:mjs|js|ts)"/g)].map(m=>m[1]).sort();
    assert.deepEqual(actual,p.imports?.get(name(i))??['Shared',...parents(i).map(name)].sort());
  }
}
function assertRestored(p,base){assert.deepEqual(fingerprint(p.dir,p.suffix),p.source);if(p.lane!=='ts')assert.deepEqual(outputHash(p),base);}
const replaceLast=(s,old,next)=>{const index=s.lastIndexOf(old);assert(index>=0);return s.slice(0,index)+next+s.slice(index+old.length);};
const leafEdit=s=>replaceLast(s,' + 1',' + 2');
const sharedEdit=(p,s)=>p.lane==='rs'?s.replace('weight: int}', 'weight: int, note?: string}') :s.replace('weight: number}', 'weight: number; note?: string}');
const negativeLeaf=(p,s)=>p.lane==='rs'?replaceLast(s,'{item, total}','{item, total: "invalid"}'):replaceLast(s,'return {item, total};','return {item, total: "invalid"};');
const negativeShared=(p,s)=>p.lane==='rs'?s.replace('weight: int}','weight: string}') :s.replace('weight: number}','weight: string}');
function measurement(p,phase,n,sample,rows,opts={}){
  const result=compile(p,opts);
  const combined=result.stdout+'\n'+result.stderr;
  if(opts.negative) assert(p.lane==='rs'? /This has type: (?:int|string)|expected to have type/.test(combined):/error TS(?:2322|2365|2345)/.test(combined),'expected an actual type mismatch');
  const compiled=combined.match(/Compiled (\d+) modules?/i);
  rows.push({n,lane:p.lane,phase,sample,ms:result.ms,status:result.status,loadAfter:os.loadavg(),compiledModules:compiled?Number(compiled[1]):null,...(opts.negative?{diagnostic:combined.replaceAll(p.dir,'<project>').slice(0,2000)}:{})});
  console.log(n,p.lane,phase,sample,result.ms.toFixed(1),result.status);
  return result;
}
assert.equal(version('rescript'),'13.0.0-alpha.8');
assert.equal(version('@rescript/runtime'),'13.0.0-alpha.8');
assert.equal(version('typescript'),'7.1.2');
assert(Number(process.versions.node.split('.')[0])>=24,'Use Node.js 24 or newer');
assert(['@rescript/darwin-arm64','@rescript/linux-arm64','@rescript/linux-x64'].includes(rsPlatform),'This pinned ReScript release supports Apple Silicon macOS and Linux arm64/x64 for this reproduction.');
assert.equal(version(rsPlatform),'13.0.0-alpha.8');
assert.equal(version(tsPlatform),'7.1.2');
assert.equal(JSON.parse(fs.readFileSync(path.join(TOOLCHAIN,'rescript/package.json'),'utf8')).optionalDependencies[rsPlatform],'13.0.0-alpha.8');
assert.match(run(process.cwd(),[ts,'--version']).stdout,/Version 7\.1\.2/);
assert.match(run(process.cwd(),[rs,'--version']).stdout,/13\.0\.0-alpha\.8/);
const binarySha256=Object.fromEntries([rsPlatform+'/bin/rescript.exe',rsPlatform+'/bin/bsc.exe',tsPlatform+'/lib/tsc'].map(p=>[p,digest(fs.readFileSync(path.join(TOOLCHAIN,p)))]));
const lock=JSON.parse(fs.readFileSync(new URL('./package-lock.json',import.meta.url),'utf8'));
const packages=Object.fromEntries(['rescript','@rescript/runtime',rsPlatform,'typescript',tsPlatform].map(p=>[p,{version:version(p),integrity:lock.packages['node_modules/'+p].integrity}]));
const info={binarySha256,packages,node:process.version,rescript:version('rescript'),rescriptRuntime:version('@rescript/runtime'),typescriptNative:version('typescript'),os:os.version(),release:os.release(),architecture:os.arch(),cpu:os.cpus()[0]?.model,logicalCpuCount:os.availableParallelism(),memory:os.totalmem(),samples:SAMPLES,packing:PACKING,commands:{rs:command('', 'rs').slice(1),ts:command('','ts').slice(1),'ts-emit':command('','ts-emit').slice(1)},startedAt:new Date().toISOString(),sizes:[],rows:[]};
fs.mkdirSync(OUT,{recursive:true});
const cases=[];
for(const n of SIZES){
  const a=generate(n,'rs'),b=generate(n,'ts'),c=generate(n,'ts-emit');
  assert.deepEqual(a.graph,b.graph);assert.deepEqual(a.graph,c.graph);assert.deepEqual(b.source,c.source);
  const reference=expected(PACKING??n),leafReference=expected(PACKING??n,true),baselines={};
  // Untimed warm-up, semantic parity, real graph and negative controls.
  for(const p of [a,b,c]){
    compile(p);check(p,reference);verifyImportGraph(p,n);baselines[p.lane]=outputHash(p);
    if(p.lane!=='ts')assert.equal(baselines[p.lane].count,n);
    if(p.lane!=='rs')assert(fs.existsSync(path.join(p.dir,'.tsbuildinfo')));
    for(const [id,transform] of [[name(n-1),s=>negativeLeaf(p,s)],['Shared',s=>negativeShared(p,s)]]){
      edit(p,id,transform,()=>{measurement(p,'negative-'+id,n,0,info.rows,{negative:true});if(p.lane==='ts-emit')assert.deepEqual(outputHash(p),baselines[p.lane]);});
      compile(p);check(p,reference);assertRestored(p,baselines[p.lane]);
    }
    const graph=p.lane!=='rs'?run(p.dir,[ts,'--project','tsconfig.json','--listFilesOnly','--incremental','false']).stdout.split(/\r?\n/).filter(Boolean):[];
    if(p.lane!=='rs') {
      assert.equal(graph.filter(f=>f.startsWith(path.join(p.dir,'src')+'/')).length,n);
      p.resolvedProgramFiles=graph.length;
    }
  }
  assert.equal(b.resolvedProgramFiles,c.resolvedProgramFiles);
  const entry={n,a,b,c,baselines,reference,leafReference};
  cases.push(entry);
  if(PACKING===null)for(let sample=1;sample<=SAMPLES;sample++)runSample(entry,sample);
  info.sizes.push({n,graph:a.graph,source:{rs:a.source,ts:b.source,'ts-emit':c.source},resolvedTsProgramFiles:b.resolvedProgramFiles,emittedRs:baselines.rs,emittedTs:baselines['ts-emit'],reference,leafReference});
  json(path.join(OUT,'partial.json'),info);
}
function runSample({n,a,b,c,baselines,reference,leafReference},sample){
    const order=[[a,b,c],[c,b,a],[b,c,a],[a,c,b],[b,a,c],[c,a,b]][(sample-1)%6];
    for(const p of order){clean(p);measurement(p,'cold',n,sample,info.rows);assertRestored(p,baselines[p.lane]);}
    for(const p of order){measurement(p,'warm-noop',n,sample,info.rows);assertRestored(p,baselines[p.lane]);}
    for(const p of order){
      edit(p,name(n-1),leafEdit,()=>{measurement(p,'leaf-body-edit',n,sample,info.rows);check(p,leafReference);});
      compile(p);assertRestored(p,baselines[p.lane]);
    }
    for(const p of order){
      edit(p,'Shared',s=>sharedEdit(p,s),()=>{measurement(p,'shared-type-edit',n,sample,info.rows);check(p,reference);});
      compile(p);check(p,reference);assertRestored(p,baselines[p.lane]);
    }
    json(path.join(OUT,'partial.json'),info);
}
if(PACKING!==null){
  assert(cases.every(c=>c.reference===cases[0].reference && c.leafReference===cases[0].leafReference));
  // Alternate physical sizes across samples to avoid a simple time-order bias.
  for(let sample=1;sample<=SAMPLES;sample++)for(const entry of sample%2?cases:[...cases].reverse())runSample(entry,sample);
}
const median=xs=>{let s=[...xs].sort((a,b)=>a-b);return (s[(s.length-1)>>1]+s[s.length>>1])/2;};
info.summary=[];
for(const {n} of info.sizes)for(const phase of ['cold','warm-noop','leaf-body-edit','shared-type-edit']){
  const stats={};
  for(const lane of ['rs','ts','ts-emit']){
    const xs=info.rows.filter(r=>r.n===n&&r.lane===lane&&r.phase===phase).map(r=>r.ms);
    stats[lane]={median:median(xs),min:Math.min(...xs),max:Math.max(...xs)};
  }
  info.summary.push({n,phase,...stats});
}
info.finishedAt=new Date().toISOString();
json(path.join(OUT,'results.json'),info);
console.table(info.summary.map(x=>({n:x.n,phase:x.phase,rsMs:x.rs.median.toFixed(1),tsCheckMs:x.ts.median.toFixed(1),tsEmitMs:x['ts-emit'].median.toFixed(1),emitTsOverRs:(x['ts-emit'].median/x.rs.median).toFixed(2)})));
