import {benchmarkSchedule,calibrationReceipt,rowsMatchSchedule,bindDriverSchedule} from "../calibration.mjs";
import {spawnSync} from "node:child_process";
import {existsSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,statSync,unlinkSync} from "node:fs";
import {resolve,dirname,join,extname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {cpus,platform,arch,release,totalmem} from "node:os";
import {isDeepStrictEqual} from "node:util";
const here=dirname(fileURLToPath(import.meta.url)),bench=dirname(here);
const porf=process.env.PORF?resolve(process.env.PORF):"porf",out=resolve(process.env.PORF_OUT||join(here,".work"));
const runs=Number(process.env.RUNS||15),n=process.env.N||"20000",warmups=process.env.WARMUPS||"3",reps=process.env.REPS||"8";
const compileTrials=Number(process.env.COMPILE_TRIALS||5);
if(!Number.isSafeInteger(compileTrials)||compileTrials<1)throw Error("invalid compile trials");
const schedule=benchmarkSchedule({n,warmups,repetitions:reps}),calibration=calibrationReceipt();
const checks=[["1","0"],["100","13"],["1000","42"],["20000","1023"]];
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
mkdirSync(out,{recursive:true});
const result={date:new Date().toISOString(),settings:{runs,n,warmups,reps,checks,schedule,calibration,compileTrials},hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},pipelines:{},errors:[],raw:[]};
function save(){writeFileSync(join(out,"results.json"),JSON.stringify(result,null,2)+"\n")}
function cmd(command,args,cwd=out){const t=performance.now(),p=spawnSync(command,args,{cwd,encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});const r={wallMs:performance.now()-t,status:p.status,signal:p.signal,stdout:p.stdout||"",stderr:p.stderr||"",error:p.error?.message};if(p.error||p.status!==0)throw Object.assign(Error(command+" "+args.join(" ")+" failed"),{result:r});return r}
function failure(name,phase,e){result.errors.push({name,phase,...e.result,error:String(e),processError:e.result?.error});save()}
function sha(path){return createHash("sha256").update(readFileSync(path)).digest("hex")}
function stats(data){if(!data.length)return null;const xs=data.slice().sort((a,b)=>a-b);return {median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1]}}
function createDriver(dir,source){const ext=extname(source),kernel=join(dir,"kernel"+ext);copyFileSync(source,kernel);
  const original=bindDriverSchedule(readFileSync(join(bench,"driver.mjs"),"utf8"),schedule),withoutMemory=',memory:process.memoryUsage(),maxRSS:process.resourceUsage().maxRSS';
  if(!original.includes(withoutMemory)||!original.includes('"./kernel.mjs"'))throw Error("driver changed; inspect adaptation");
  writeFileSync(join(dir,"entry.mjs"),original.replace('"./kernel.mjs"',JSON.stringify("./kernel"+ext)).replace(withoutMemory,""));return sha(kernel)}
function parse(r){const x=JSON.parse(r.stdout);if(!Array.isArray(x.rows)||x.rows.length!==names.length||!x.rows.every((row,i)=>row.name===names[i]&&Number.isFinite(row.checksum)))throw Error("unexpected workload rows");return x}
let sources=[["handwritten-ts",join(bench,"handwritten.ts")],["rescript-js",process.env.RES_JS||join(bench,"generated/js/Kernel.mjs")],["rescript-ts",process.env.RES_TS||join(bench,"generated/ts/Kernel.mts")],["rescript-ts-erased",process.env.RES_ERASED||join(bench,"generated/ts-erased/Kernel.mts")]];
if(process.env.PORF_TUNE==="1"){
 const typed=sources.find(x=>x[0]==="rescript-ts")[1],erased=sources.find(x=>x[0]==="rescript-ts-erased")[1];
 const compiler=process.env.PORF_CC||"clang-18 -fuse-ld=lld";
 const cxx=process.env.PORF_CXX||"clang++-18 -fuse-ld=lld";
 const common=["--compiler="+compiler,"--cxx="+cxx];
 sources=[];
 for(const [suffix,opts] of [["baseline",[]],["lto",["--flto"]],["native",["--march=native"]],["lto-native",["--flto","--march=native"]]]){
  sources.push(["rescript-ts-"+suffix,typed,[...common,...opts]],["rescript-ts-erased-"+suffix,erased,[...common,...opts]]);
 }
 sources.push(["rescript-ts-no-opt-types",typed,[...common,"--no-opt-types"]]);
 result.tuning={compiler,cxx,description:"Matched same-host typed/erased matrix and optimizer-side type ablation. Native architecture is runner-specific."};
}
if(process.env.JS_BASELINES==="1"){
 if(process.env.PORF_TUNE==="1")throw Error("run the baseline and tuning matrices separately");
 const compiler=process.env.PORF_CC||"clang-18 -fuse-ld=lld-18",cxx=process.env.PORF_CXX||"clang++-18 -fuse-ld=lld-18";
 const common=["--compiler="+compiler,"--cxx="+cxx];
 sources=sources.map(([name,file])=>[name,file,common]);
 sources.push(["handwritten-ts-erased",process.env.HANDWRITTEN_ERASED||join(bench,".handwritten","handwritten-erased.ts"),common],["handwritten-js",join(bench,"handwritten-js.mjs"),common]);
 result.tuning={compiler,cxx,description:"Matched baseline including independent handwritten JavaScript and same-extension physical handwritten TS erasure; no optional LTO/CPU tuning."};
}
try{result.version=cmd(porf,["--version"]).stdout.trim(); if(!/alpha[ -]?28|728a70c/.test(result.version))throw Error("Porffor version mismatch");result.hostCompiler=cmd(result.tuning?.compiler.split(" ")[0]||process.env.CC||"cc",["--version"]).stdout;result.node=process.version;result.porfSha256=existsSync(porf)?sha(porf):null}catch(e){failure("toolchain","setup",e);process.exit(1)}
const refDir=join(out,"reference");mkdirSync(refDir,{recursive:true});createDriver(refDir,sources[0][1]);
const reference=(args)=>parse(cmd(process.execPath,[join(refDir,"entry.mjs"),...args],refDir));
let expected;try{expected=checks.map(([len,seed])=>reference(["check",len,seed]).rows)}catch(e){failure("node-reference","correctness",e);process.exit(1)}
if(process.env.BENCHMARK_CURRENT==="1")sources=sources.filter(([name])=>name!=="handwritten-ts-erased");
const valid=[];
for(const [name,path,flags=[]] of sources){try{
 const source=resolve(path),dir=join(out,name);mkdirSync(dir,{recursive:true});const row=result.pipelines[name]={source,sourceSha256:createDriver(dir,source),mode:"native-aot",flags,compileTrialsMs:[]};
 const exe=join(dir,"program"),build=(target)=>cmd(porf,["native","entry.mjs",...flags,"-o",target],dir);
 const first=build(exe);row.compileTrialsMs.push(first.wallMs);writeFileSync(join(dir,"compile.stdout"),first.stdout);writeFileSync(join(dir,"compile.stderr"),first.stderr);
 if(readFileSync(exe).subarray(0,4).toString("hex")!=="7f454c46")throw Error("not a native ELF");
 row.executableBytes=statSync(exe).size;row.elf=cmd("readelf",["-h",exe]).stdout;
 const actual=checks.map(([len,seed])=>parse(cmd(exe,["check",len,seed],dir)).rows);
 row.correctness={actual,expected,same:isDeepStrictEqual(actual,expected)};
 if(!row.correctness.same)throw Error("checksum disagreement");
 valid.push({name,dir,exe,row,build});save();
 try{const c=cmd(porf,["c","entry.mjs",...flags,"-o",join(dir,"program.c")],dir);row.cSourceBytes=statSync(join(dir,"program.c")).size;row.cSha256=sha(join(dir,"program.c"));row.cCompileMs=c.wallMs;row.cEvidenceNote="C source only, not timed executable"}catch(e){failure(name,"c-source",e)}
 }catch(e){failure(name,"compile-or-correctness",e)}}
for(let i=0;i<runs;i++){
 const seed=String(42+i%11),args=["bench",n,seed,warmups,reps],ref=reference(args);
 for(const stage of valid.map((_,j)=>valid[(i+j)%valid.length])){try{
  const {name,dir,exe}=stage,start=cmd(exe,["startup"],dir);
  if(start.stdout.trim()!=="ready")throw Error("startup output disagreement");
  const rssPath=join(dir,"rss.txt"),work=cmd("/usr/bin/time",["-f","%M","-o",rssPath,exe,...args],dir),data=parse(work);
  const match=isDeepStrictEqual(data.rows.map(x=>[x.name,x.checksum,x.expected]),ref.rows.map(x=>[x.name,x.checksum,x.expected]));
  const peakRSSKiB=Number(readFileSync(rssPath,"utf8").trim());
  const finiteTimes=data.rows.every(x=>Number.isFinite(x.elapsedMs)&&x.elapsedMs>0&&Number.isFinite(x.throughputUnitsPerSec));
  const measuredChecksumsMatch=match&&rowsMatchSchedule(data.rows,schedule)&&finiteTimes&&Number.isFinite(peakRSSKiB)&&peakRSSKiB>0;
  result.raw.push({pipeline:name,run:i,startupMs:start.wallMs,processWallMs:work.wallMs,peakRSSKiB,measuredChecksumsMatch,...data});
  if(!measuredChecksumsMatch)throw Error("measured checksum/RSS/timing disagreement");
 }catch(e){failure(stage.name,"benchmark",e)}}
 save();
}
for(const {name,row,build,exe} of valid){
 for(let trial=1;trial<compileTrials;trial++){try{const p=exe+".repeat";row.compileTrialsMs.push(build(p).wallMs);unlinkSync(p)}catch(e){failure(name,"compile-trials",e);break}}
 const rows=result.raw.filter(x=>x.pipeline===name&&x.measuredChecksumsMatch);
 row.summary={count:rows.length,compileMs:stats(row.compileTrialsMs),startupMs:stats(rows.map(x=>x.startupMs)),maxRSSKiB:stats(rows.map(x=>x.peakRSSKiB)),throughput:Object.fromEntries(names.map(name=>[name,stats(rows.map(x=>x.rows.find(y=>y.name===name).throughputUnitsPerSec))]))};
}
save();console.log(JSON.stringify({pipelines:result.pipelines,errors:result.errors.map(x=>({name:x.name,phase:x.phase,error:x.error}))},null,2));
if(!Object.values(result.pipelines).some(x=>x.summary?.count===runs))process.exitCode=1;
