import {benchmarkSchedule,calibrationReceipt,rowsMatchSchedule,checksumStep} from "../calibration.mjs";
import {spawnSync} from "node:child_process";
import {existsSync,readFileSync,writeFileSync,mkdirSync,statSync,unlinkSync,copyFileSync} from "node:fs";
import {resolve,dirname,join,extname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {cpus,platform,arch,release,totalmem} from "node:os";
import {isDeepStrictEqual} from "node:util";
const here=dirname(fileURLToPath(import.meta.url)),bench=dirname(here),root=dirname(bench);
const perry=resolve(process.env.PERRY||"perry"),out=resolve(process.env.PERRY_OUT||join(here,".work"));
const runs=Number(process.env.RUNS||15),n=Number(process.env.N||20000),warmups=Number(process.env.WARMUPS||3),reps=Number(process.env.REPS||8);
const compileTrials=Number(process.env.COMPILE_TRIALS||5);
if(!Number.isSafeInteger(compileTrials)||compileTrials<1)throw Error("invalid compile trials");
const schedule=benchmarkSchedule({n,warmups,repetitions:reps}),calibration=calibrationReceipt();
const checks=[[1,0],[100,13],[1000,42],[20000,1023]],names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
mkdirSync(out,{recursive:true});
const result={date:new Date().toISOString(),settings:{runs,n,warmups,reps,checks,schedule,calibration,compileTrials},hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},pipelines:{},errors:[],raw:[]};
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
function save(){writeFileSync(join(out,"results.json"),JSON.stringify(result,null,2)+"\n")}
function cmd(command,args,cwd=out){const t=performance.now(),p=spawnSync(command,args,{cwd,encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});const r={wallMs:performance.now()-t,status:p.status,signal:p.signal,stdout:p.stdout||"",stderr:p.stderr||"",error:p.error?.message};if(p.error||p.status!==0)throw Object.assign(Error(command+" "+args.join(" ")+" failed"),{result:r});return r}
function fail(name,phase,e){result.errors.push({name,phase,...e.result,error:String(e),processError:e.result?.error});save()}
function stats(v){if(!v.length)return null;const xs=v.slice().sort((a,b)=>a-b);return {median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1]}}
result.version=cmd(perry,["--version"]).stdout.trim();result.compilerSha256=sha(perry);
if(!result.version.includes("0.5.1665"))throw Error("wrong compiler version");
writeFileSync(join(out,"compile-help.txt"),cmd(perry,["compile","--help"]).stdout);
const handwritten=join(bench,"handwritten.ts"),ref=await import(pathToFileURL(handwritten));
const exact=join(bench,"generated");
const stages=[["rescript-ts",process.env.RES_TS||join(exact,"ts/Kernel.mts")],["rescript-ts-erased",process.env.RES_ERASED||join(exact,"ts-erased/Kernel.mts")],["rescript-js",process.env.RES_JS||join(exact,"js/Kernel.mjs")],["handwritten-ts",handwritten],["handwritten-ts-erased",join(bench,".handwritten/handwritten-erased.ts")],["handwritten-js",join(bench,"handwritten-js.mjs")]];
function makeDriver(source,selected){
 // Adapt the driver only: preserve the entire source module byte-for-byte; direct named calls expose native type information.
 const original=readFileSync(join(bench,"driver.mjs"),"utf8");
 const d='import { '+selected.join(", ")+' } from '+JSON.stringify("./kernel"+extname(source))+';\n';
 let body='const args=process.argv.slice(2);\nconst n=Number(args[1]||20000),seed=Number(args[2]||42),warmups=Number(args[3]||3),repetitions=Number(args[4]||8);\n';
 body+='if(args[0]==="startup"){ console.log("ready") } else {\nconst rows=[];\n';
 for(const name of selected){
 const actual=schedule[name];
 body+=' { const expected='+name+'(n,seed); if(args[0]==="check") rows.push({name:'+JSON.stringify(name)+',checksum:expected,expected:expected,elapsedMs:0,throughputUnitsPerSec:0}); else { for(let i=0;i<'+actual.warmups+';i++) '+name+'(n,seed); const t=performance.now(); let checksum=0; for(let i=0;i<'+actual.repetitions+';i++) checksum=(checksum+'+name+'(n,(seed+i)&1023))%1000000007; const elapsedMs=performance.now()-t; rows.push({name:'+JSON.stringify(name)+',checksum,expected,elapsedMs,warmups:'+actual.warmups+',repetitions:'+actual.repetitions+',throughputUnitsPerSec:n*'+actual.repetitions+'/elapsedMs*1000}); } }\n'
 }
 body+='console.log(JSON.stringify({n,seed,warmups,repetitions,rows})); }\n';return d+body;
}
function parse(r,selected){const x=JSON.parse(r.stdout.trim());if(!Array.isArray(x.rows)||x.rows.length!==selected.length||!x.rows.every((row,i)=>row.name===selected[i]&&Number.isFinite(row.checksum)))throw Error("unexpected workload rows");return x}
const expected=(selected,len,seed)=>selected.map(name=>({name,checksum:ref[name](len,seed)}));
const valid=[];
function prepare(name,source,selected){
 const dir=join(out,name);mkdirSync(dir,{recursive:true});let row=result.pipelines[name]={source,selected,mode:"native-aot-candidate",compileTrialsMs:[]};
 try{
  const kernel=join(dir,"kernel"+extname(source));copyFileSync(source,kernel);row.sourceSha256=sha(kernel);
  const entry=join(dir,"entry.ts");writeFileSync(entry,makeDriver(source,selected));
  const exe=join(dir,"program");
  // Fix host CPU baseline consistently, default safe arithmetic, no build/object cache.
  const flags=["--march","native","--no-cache"];
  row.flags=flags;
  const build=p=>cmd(perry,["compile",entry,"-o",p,...flags],dir);
  let first;try{first=build(exe)}catch(e){writeFileSync(join(dir,"compile.stdout"),e.result?.stdout||"");writeFileSync(join(dir,"compile.stderr"),e.result?.stderr||"");throw e}
  row.compileTrialsMs.push(first.wallMs);
  writeFileSync(join(dir,"compile.stdout"),first.stdout);writeFileSync(join(dir,"compile.stderr"),first.stderr);
  if(readFileSync(exe).subarray(0,4).toString("hex")!=="7f454c46")throw Error("not a native ELF");
  row.executableBytes=statSync(exe).size;
  for(const [tool,args,file] of [["file",[exe],"file.txt"],["ldd",[exe],"ldd.txt"],["readelf",["-d",exe],"readelf.txt"],["nm",["-C",exe],"symbols.txt"]]){const r=spawnSync(tool,args,{encoding:"utf8",maxBuffer:40*1024*1024});writeFileSync(join(dir,file),(r.stdout||"")+(r.stderr||""))}
  // Require explicit native-routing evidence from compiler output. Runtime helper names not necessarily V8.
  const logs=first.stdout+"\n"+first.stderr;
  const route=logs.split("\n").filter(x=>/v8|interpre|fallback|native|compiled|module/i.test(x));row.routing=route;
  const suspectedV8=route.some(x=>/\b[1-9]\d*\s+(?:JavaScript\s+)?modules?\s+(?:to\s+interpret|via\s+v8|routed\s+to\s+v8)|(?:v8|interpreted)\s+modules?\s*[:=]\s*[1-9]|(?:v8|interpret(?:ed|ing))[^\n]*kernel\.(?:mjs|mts|ts)|kernel\.(?:mjs|mts|ts)[^\n]*(?:v8|interpret)/i.test(x));
  row.suspectedV8=suspectedV8;
  const actual=checks.map(([len,seed])=>parse(cmd(exe,["check",String(len),String(seed)],dir),selected).rows.map(({name,checksum})=>({name,checksum})));
  const expectedRows=checks.map(([len,seed])=>expected(selected,len,seed));
  row.correctness={actual,expected:expectedRows,same:isDeepStrictEqual(actual,expectedRows)};
  if(!row.correctness.same)throw Error("checksum disagreement");
  try {const evidence=cmd(perry,["compile",entry,"-o",exe+".report",...flags,"--opt-report=json","--explain-lowering"],dir);writeFileSync(join(dir,"lowering-report.txt"),evidence.stdout+"\n"+evidence.stderr);unlinkSync(exe+".report")}catch(e){fail(name,"lowering-report",e)}
  if(suspectedV8){row.mode="v8-or-interpreter-suspected";throw Error("V8 routing indicated; exclude from native timing")}
  row.mode="native-aot-candidate"; // classify only after inspecting log/report; no assumption ELF alone equals proof.
  valid.push({name,dir,exe,row,build,selected});save();return true
 }catch(e){fail(name,"compile-or-correctness",e);return false}
}
for(const [name,path] of stages)if(process.env.BENCHMARK_CURRENT!=="1"||name!=="handwritten-ts-erased")prepare(name,path,names);
if(!valid.length&&process.env.PERRY_ISOLATE==="1")for(const [name,path] of stages)for(const kernel of names)prepare(name+"-"+kernel,path,[kernel]);
for(let i=0;i<runs;i++){
 const seed=42+i%11;for(const stage of valid.map((_,j)=>valid[(i+j)%valid.length]))try{
  const {name,dir,exe,selected}=stage,start=cmd(exe,["startup"],dir);
  if(start.stdout.trim()!=="ready")throw Error("startup output disagreement");
  const rss=join(dir,"rss.txt"),work=cmd("/usr/bin/time",["-f","%M","-o",rss,exe,"bench",String(n),String(seed),String(warmups),String(reps)],dir),data=parse(work,selected);
  const refRows=selected.map(name=>{let checksum=0;for(let j=0;j<schedule[name].repetitions;j++)checksum=checksumStep(checksum,ref[name](n,(seed+j)&1023));return {name,checksum,expected:ref[name](n,seed)}});
  const match=isDeepStrictEqual(data.rows.map(({name,checksum,expected})=>({name,checksum,expected})),refRows);
  const peakRSSKiB=Number(readFileSync(rss,"utf8").trim()),finite=data.rows.every(x=>Number.isFinite(x.elapsedMs)&&x.elapsedMs>0&&Number.isFinite(x.throughputUnitsPerSec));
  const measuredChecksumsMatch=match&&rowsMatchSchedule(data.rows,schedule,selected)&&finite&&Number.isFinite(peakRSSKiB)&&peakRSSKiB>0;
  result.raw.push({pipeline:name,run:i,startupMs:start.wallMs,processWallMs:work.wallMs,peakRSSKiB,measuredChecksumsMatch,...data});
  if(!measuredChecksumsMatch)throw Error("measured checksum/RSS/timing disagreement");
 }catch(e){fail(stage.name,"benchmark",e)}
 save();
}
for(const {name,row,build,exe,selected} of valid){
 for(let trial=1;trial<compileTrials;trial++)try{const p=exe+".repeat";row.compileTrialsMs.push(build(p).wallMs);unlinkSync(p)}catch(e){fail(name,"compile-trials",e);break}
 const rows=result.raw.filter(x=>x.pipeline===name&&x.measuredChecksumsMatch);
 row.summary={count:rows.length,compileMs:stats(row.compileTrialsMs),startupMs:stats(rows.map(x=>x.startupMs)),maxRSSKiB:stats(rows.map(x=>x.peakRSSKiB)),throughput:Object.fromEntries(selected.map(name=>[name,stats(rows.map(x=>x.rows.find(y=>y.name===name).throughputUnitsPerSec))]))};
}
save();console.log(JSON.stringify({pipelines:result.pipelines,errors:result.errors.map(x=>({name:x.name,phase:x.phase,error:x.error}))},null,2));
