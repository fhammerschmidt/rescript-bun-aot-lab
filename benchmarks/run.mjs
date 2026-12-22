import {benchmarkSchedule,calibrationReceipt,rowsMatchSchedule,bindDriverSchedule} from "./calibration.mjs";
import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync,statSync,existsSync,unlinkSync} from "node:fs";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {cpus,platform,arch,totalmem,release} from "node:os";
const here=dirname(fileURLToPath(import.meta.url)),bun=process.env.BUN||"bun";
const runs=Number(process.env.RUNS||15),n=process.env.N||"20000",repetitions=process.env.REPS||"8",warmups=process.env.WARMUPS||"3";
const compileTrials=Number(process.env.COMPILE_TRIALS||5);
if(!Number.isSafeInteger(compileTrials)||compileTrials<1)throw Error("invalid compile trials");
const schedule=benchmarkSchedule({n,warmups,repetitions:repetitions}),calibration=calibrationReceipt();
const output=resolve(process.env.BENCH_OUT||join(here,".work"));mkdirSync(output,{recursive:true});
const results={date:new Date().toISOString(),hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},settings:{runs,n,repetitions,warmups,schedule,calibration,compileTrials},pipelines:{},errors:[],raw:[]};
function cmd(command,args){const t=performance.now(),r=spawnSync(command,args,{encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});const result={wallMs:performance.now()-t,stdout:r.stdout||"",stderr:r.stderr||"",status:r.status,error:r.error?.message};if(r.error||r.status!==0)throw Object.assign(Error(command+" "+args.join(" ")+" failed"),{result});return result}
results.bun=cmd(bun,["--revision"]).stdout.trim();
const stages=[];
function prepare(name,source,mode,extraFlags=[]){
 if(process.env.BENCHMARK_CURRENT==="1" && !["handwritten-ts-aot","rescript-js-aot","rescript-ts-aot","rescript-js-jit","handwritten-ts-jit","rescript-ts-erased-aot","handwritten-js-aot"].includes(name))return;
 if(!existsSync(source)){results.errors.push({name,error:"missing input "+source});return}
 const dir=join(output,name);mkdirSync(dir,{recursive:true});const kernel=resolve(source),entry=join(dir,"entry.mjs");
 writeFileSync(entry,bindDriverSchedule(readFileSync(join(here,"driver.mjs"),"utf8"),schedule).replace('"./kernel.mjs"',JSON.stringify(kernel)));
 let command=bun,args=["run",entry];
 const row={mode,extraFlags,kernel:kernel.replace(here,"."),entry:entry.replace(here,".")};
 if(mode==="aot"){try{const executable=join(dir,"program"),build=cmd(bun,["compile",entry,"--outfile",executable,"--explain=json",...extraFlags]);row.compileTrialsMs=[build.wallMs];row.executableBytes=statSync(executable).size;row.explain=build.stdout.split("\n").flatMap(l=>{try{const a=JSON.parse(l);return a.accesses?[a]:[]}catch{return []}})[0];writeFileSync(join(dir,"compile.stdout"),build.stdout);writeFileSync(join(dir,"compile.stderr"),build.stderr);command=executable;args=[]}catch(e){results.errors.push({name,...e.result,error:String(e)});return}}
 stages.push({name,command,args,row});results.pipelines[name]=row;
}
const ts=join(here,"handwritten.ts"),js=process.env.RES_JS||join(here,"generated","js","Kernel.mjs"),emitted=process.env.RES_TS||join(here,"generated","ts","Kernel.mts"),erased=process.env.RES_ERASED||join(here,"generated","ts-erased","Kernel.mts");
prepare("handwritten-ts-aot",ts,"aot");
prepare("rescript-js-aot",js,"aot");
prepare("rescript-ts-aot",emitted,"aot");
prepare("rescript-js-jit",js,"jit");
prepare("handwritten-ts-jit",ts,"jit");
prepare("rescript-ts-erased-aot",erased,"aot");
prepare("rescript-ts-internal-erased-aot",emitted,"aot",["--aot-erase-types"]);
if(process.env.JS_BASELINES==="1"){
 const handwrittenErased=process.env.HANDWRITTEN_ERASED||join(here,".handwritten","handwritten-erased.ts");
 const handwrittenJS=join(here,"handwritten-js.mjs");
 prepare("handwritten-ts-erased-aot",handwrittenErased,"aot");
 prepare("handwritten-ts-erased-jit",handwrittenErased,"jit");
 prepare("handwritten-ts-internal-erased-aot",ts,"aot",["--aot-erase-types"]);
 prepare("handwritten-ts-erased-js-aot",join(dirname(handwrittenErased),"handwritten-erased.mjs"),"aot");
 prepare("handwritten-js-aot",handwrittenJS,"aot");
 prepare("handwritten-js-jit",handwrittenJS,"jit");
}
const reference=stages.find(x=>x.name==="handwritten-ts-jit");
function invoke(s,args){return cmd(s.command,[...s.args,...args])}
const checks=[["1","0"],["100","13"],["1000","42"],["20000","1023"]];
const expected=checks.map(([len,seed])=>JSON.parse(invoke(reference,["check",len,seed]).stdout).rows);
const valid=[];
for(const stage of stages){try{const actual=checks.map(([len,seed])=>JSON.parse(invoke(stage,["check",len,seed]).stdout).rows),same=JSON.stringify(actual)===JSON.stringify(expected);stage.row.correctness={same,inputs:checks,actual};if(!same){results.errors.push({name:stage.name,error:"checksum disagreement"});continue}valid.push(stage)}catch(e){results.errors.push({name:stage.name,...e.result,error:String(e)})}}
function save(){writeFileSync(join(output,"results.json"),JSON.stringify(results,null,2)+"\n")}
save();
for(let i=0;i<runs;i++){
 for(const stage of valid.map((_,j)=>valid[(i+j)%valid.length])){try{const startup=invoke(stage,["startup"]),work=invoke(stage,["bench",n,String(42+i%11),warmups,repetitions]),data=JSON.parse(work.stdout);results.raw.push({pipeline:stage.name,run:i,startupMs:startup.wallMs,processWallMs:work.wallMs,...data})}catch(e){results.errors.push({name:stage.name,...e.result,error:String(e)})}}
 const rows=results.raw.filter(x=>x.run===i),ref=rows.find(x=>x.pipeline==="handwritten-ts-jit");
 if(ref)for(const r of rows){r.measuredChecksumsMatch=rowsMatchSchedule(r.rows,schedule)&&r.rows.every(x=>Number.isFinite(x.elapsedMs)&&x.elapsedMs>0&&Number.isFinite(x.throughputUnitsPerSec))&&JSON.stringify(r.rows.map(x=>[x.name,x.checksum]))===JSON.stringify(ref.rows.map(x=>[x.name,x.checksum]));if(!r.measuredChecksumsMatch)results.errors.push({name:r.pipeline,error:"measured checksum mismatch",run:i})}
 save();
}
function stats(v){if(!v.length)return null;const xs=v.slice().sort((a,b)=>a-b);return {median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1]}}
for(const stage of valid){
 const rows=results.raw.filter(x=>x.pipeline===stage.name&&x.measuredChecksumsMatch);
 if(stage.row.mode==="aot"){for(let t=1;t<compileTrials;t++){try{const tmp=stage.command+".repeat",r=cmd(bun,["compile",join(output,stage.name,"entry.mjs"),"--outfile",tmp,"--explain=json",...stage.row.extraFlags]);stage.row.compileTrialsMs.push(r.wallMs);unlinkSync(tmp)}catch(e){results.errors.push({name:stage.name,...e.result,error:String(e)});break}}}
 stage.row.summary={count:rows.length,compileMs:stats(stage.row.compileTrialsMs||[]),startupMs:stats(rows.map(x=>x.startupMs)),maxRSSKiB:stats(rows.map(x=>x.maxRSS)),throughput:Object.fromEntries(expected[0].map(({name})=>[name,stats(rows.map(x=>x.rows.find(r=>r.name===name).throughputUnitsPerSec))]))}
}
save();
console.log(JSON.stringify({pipelines:Object.fromEntries(Object.entries(results.pipelines).map(([k,v])=>[k,v.summary])),errors:results.errors.map(x=>({name:x.name,error:x.error}))},null,2));
