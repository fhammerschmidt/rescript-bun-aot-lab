import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {cpus,platform,arch,totalmem,release} from "node:os";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {benchmarkSchedule,calibrationReceipt} from "../calibration.mjs";

const here=dirname(fileURLToPath(import.meta.url)),bench=dirname(here);
const runs=Number(process.env.RUNS||15),n=Number(process.env.N||20000),warmups=Number(process.env.WARMUPS||3),repetitions=Number(process.env.REPS||8);
const schedule=benchmarkSchedule({n,warmups,repetitions}),out=resolve(process.env.NODE_OUT||join(bench,".work/node"));
const names=Object.keys(schedule);
mkdirSync(out,{recursive:true});
const results={date:new Date().toISOString(),node:process.version,v8:process.versions.v8,hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},settings:{runs,n,warmups,repetitions,schedule,calibration:calibrationReceipt()},pipelines:{},errors:[],raw:[]};
const sources=[
 ["handwritten-js-jit",join(bench,"handwritten-js.mjs")],
 ["handwritten-ts-jit",join(bench,"handwritten.ts")],
 ["rescript-js-jit",process.env.RES_JS||join(bench,"generated/js/Kernel.mjs")],
 ["rescript-ts-jit",process.env.RES_TS||join(bench,"generated/ts/Kernel.mts")]
];
function save(){writeFileSync(join(out,"results.json"),JSON.stringify(results,null,2)+"\n")}
function invoke(entry,args){
 const t=performance.now(),p=spawnSync(process.execPath,[entry,...args],{encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});
 if(p.error||p.status!==0)throw Error(p.error?.message||p.stderr||String(p.status));
 return {wallMs:performance.now()-t,stdout:p.stdout};
}
const stages=sources.map(([name,source])=>{
 const entry=join(out,name,"entry.mjs");mkdirSync(dirname(entry),{recursive:true});
 writeFileSync(entry,readFileSync(join(bench,"driver.mjs"),"utf8").replace('"./kernel.mjs"',JSON.stringify(resolve(source))));
 const row={mode:"jit",kernel:source,sourceSha256:createHash("sha256").update(readFileSync(source)).digest("hex")};results.pipelines[name]=row;
 return {name,entry,row};
});
const checks=[["1","0"],["100","13"],["1000","42"],["20000","1023"]];
const expected=checks.map(([len,seed])=>JSON.parse(invoke(stages[0].entry,["check",len,seed]).stdout).rows.map(({name,checksum})=>({name,checksum})));
for(const s of stages){
 const actual=checks.map(([len,seed])=>JSON.parse(invoke(s.entry,["check",len,seed]).stdout).rows.map(({name,checksum})=>({name,checksum})));
 s.row.correctness={same:isDeepStrictEqual(actual,expected),inputs:checks,actual};
 if(!s.row.correctness.same)throw Error(s.name+": checksum mismatch");
}
save();
for(let i=0;i<runs;i++){
 const seed=42+i%11,args=["bench",String(n),String(seed),String(warmups),String(repetitions),JSON.stringify(schedule)];
 const cycle=[];
 for(const s of stages.map((_,j)=>stages[(i+j)%stages.length])){
  const start=invoke(s.entry,["startup"]),work=invoke(s.entry,args),data=JSON.parse(work.stdout);
  const finite=data.rows.length===names.length&&data.rows.every((r,j)=>r.name===names[j]&&Number.isFinite(r.elapsedMs)&&r.elapsedMs>0&&Number.isFinite(r.throughputUnitsPerSec)&&r.warmups===schedule[r.name].warmups&&r.repetitions===schedule[r.name].repetitions&&Math.abs(r.throughputUnitsPerSec-n*r.repetitions*1000/r.elapsedMs)<=r.throughputUnitsPerSec*1e-10);
  if(!finite)throw Error(s.name+": invalid timing");
  cycle.push({pipeline:s.name,run:i,startupMs:start.wallMs,processWallMs:work.wallMs,...data});
 }
 const ref=cycle.find(r=>r.pipeline==="handwritten-js-jit").rows.map(({name,checksum,expected})=>({name,checksum,expected}));
 for(const row of cycle){
  row.measuredChecksumsMatch=isDeepStrictEqual(row.rows.map(({name,checksum,expected})=>({name,checksum,expected})),ref);
  if(!row.measuredChecksumsMatch)throw Error(row.pipeline+": measured checksum mismatch");
  results.raw.push(row);
 }
 save();
}
function stats(xs){const v=xs.slice().sort((a,b)=>a-b),mid=Math.floor(v.length/2);return {median:v.length%2?v[mid]:(v[mid-1]+v[mid])/2,p95:v[Math.ceil(v.length*.95)-1]}}
for(const s of stages){
 const rows=results.raw.filter(r=>r.pipeline===s.name);
 s.row.summary={count:rows.length,startupMs:stats(rows.map(r=>r.startupMs)),maxRSSKiB:stats(rows.map(r=>r.maxRSS)),throughput:Object.fromEntries(names.map(name=>[name,stats(rows.map(r=>r.rows.find(x=>x.name===name).throughputUnitsPerSec))]))};
}
save();
console.log(JSON.stringify({version:results.node,v8:results.v8,schedule,pipelines:Object.fromEntries(stages.map(s=>[s.name,s.row.summary]))},null,2));
