import {benchmarkSchedule,calibrationReceipt,rowsMatchSchedule,bindDriverSchedule} from "../calibration.mjs";
import {spawnSync} from "node:child_process";
import {existsSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,statSync,unlinkSync} from "node:fs";
import {resolve,dirname,join,extname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {cpus,platform,arch,release,totalmem} from "node:os";
import {isDeepStrictEqual} from "node:util";
const here=dirname(fileURLToPath(import.meta.url)),bench=dirname(here);
const scriptc=process.env.SCRIPTC?resolve(process.env.SCRIPTC):"scriptc",out=resolve(process.env.SCRIPTC_OUT||join(here,".work"));
const runs=Number(process.env.RUNS||15),n=process.env.N||"20000",warmups=process.env.WARMUPS||"3",reps=process.env.REPS||"8";
const compileTrials=Number(process.env.COMPILE_TRIALS||5);
if(!Number.isSafeInteger(compileTrials)||compileTrials<1)throw Error("invalid compile trials");
const schedule=benchmarkSchedule({n,warmups,repetitions:reps}),calibration=calibrationReceipt();
const checks=[["1","0"],["100","13"],["1000","42"],["20000","1023"]];
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
mkdirSync(out,{recursive:true});
const result={date:new Date().toISOString(),settings:{runs,n,warmups,reps,checks,schedule,calibration,compileTrials},compilerFlags:["--backend=llvm","--optimization=release"],hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},pipelines:{},errors:[],raw:[]};
function save(){writeFileSync(join(out,"results.json"),JSON.stringify(result,null,2)+"\n")}
function cmd(command,args,cwd=out){const t=performance.now(),p=spawnSync(command,args,{cwd,encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});const r={wallMs:performance.now()-t,status:p.status,signal:p.signal,stdout:p.stdout||"",stderr:p.stderr||"",error:p.error?.message};if(p.error||p.status!==0)throw Object.assign(Error(command+" "+args.join(" ")+" failed"),{result:r});return r}
function failure(name,phase,e){result.errors.push({name,phase,...e.result,error:String(e),processError:e.result?.error});save()}
function sha(path){return createHash("sha256").update(readFileSync(path)).digest("hex")}
function stats(data){if(!data.length)return null;const xs=data.slice().sort((a,b)=>a-b);return {median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1]}}
function createDriver(dir,source){const ext=extname(source),kernel=join(dir,"kernel"+ext);copyFileSync(source,kernel);
 const original=bindDriverSchedule(readFileSync(join(bench,"driver.mjs"),"utf8"),schedule);if(!original.includes('"./kernel.mjs"'))throw Error("driver changed");
 writeFileSync(join(dir,"entry.mjs"),original.replace('"./kernel.mjs"',JSON.stringify("./kernel"+ext)));return sha(kernel)}
function parse(r){const x=JSON.parse(r.stdout);if(!Array.isArray(x.rows)||x.rows.length!==names.length||!x.rows.every((row,i)=>row.name===names[i]&&Number.isFinite(row.checksum)))throw Error("unexpected workload rows");return x}
const sources=[["handwritten-ts",join(bench,"handwritten.ts")],["rescript-js",process.env.RES_JS||join(bench,"generated/js/Kernel.mjs")],["rescript-ts",process.env.RES_TS||join(bench,"generated/ts/Kernel.mts")],["rescript-ts-erased",process.env.RES_ERASED||join(bench,"generated/ts-erased/Kernel.mts")],["handwritten-ts-erased",process.env.HANDWRITTEN_ERASED||join(bench,".handwritten/handwritten-erased.ts")],["handwritten-js",join(bench,"handwritten-js.mjs")]];
try{result.version=cmd(scriptc,["--version"]).stdout.trim();if(result.version!=="0.6.0")throw Error("scriptc version mismatch");result.linker=process.env.SCRIPTC_LINKER||"clang";result.linkerVersion=cmd(result.linker,["--version"]).stdout;result.node=process.version;result.scriptcSha256=existsSync(scriptc)?sha(scriptc):null}catch(e){failure("toolchain","setup",e);process.exit(1)}
const refDir=join(out,"reference");mkdirSync(refDir,{recursive:true});createDriver(refDir,sources[0][1]);
const reference=(args)=>parse(cmd(process.execPath,[join(refDir,"entry.mjs"),...args],refDir));
let expected;try{expected=checks.map(([len,seed])=>reference(["check",len,seed]).rows)}catch(e){failure("node-reference","correctness",e);process.exit(1)}
const valid=[];
for(const [name,path] of sources){if(process.env.BENCHMARK_CURRENT==="1"&&name==="handwritten-ts-erased")continue;try{
 const source=resolve(path),dir=join(out,name);mkdirSync(dir,{recursive:true});const row=result.pipelines[name]={source,sourceSha256:createDriver(dir,source),mode:"native-aot",compileTrialsMs:[]};
 let report;try{report=cmd(scriptc,["coverage","entry.mjs","--print=diagnostics","--fail-on=node-islands"],dir)}catch(e){if(e.result)writeFileSync(join(dir,"coverage.json"),e.result.stdout);throw e}
 writeFileSync(join(dir,"coverage.json"),report.stdout);row.coverage=JSON.parse(report.stdout);
 if(!row.coverage.success)throw Error("coverage gate failed including node-islands");
 const exe=join(dir,"program"),build=(target)=>cmd(scriptc,["build","entry.mjs",...result.compilerFlags,"-o",target],dir);
 const first=build(exe);row.compileTrialsMs.push(first.wallMs);writeFileSync(join(dir,"compile.stdout"),first.stdout);writeFileSync(join(dir,"compile.stderr"),first.stderr);
 if(readFileSync(exe).subarray(0,4).toString("hex")!=="7f454c46")throw Error("not a native ELF");
 row.executableBytes=statSync(exe).size;row.elf=cmd("readelf",["-h",exe]).stdout;
 const actual=checks.map(([len,seed])=>parse(cmd(exe,["check",len,seed],dir)).rows);
 row.correctness={actual,expected,same:isDeepStrictEqual(actual,expected)};
 if(!row.correctness.same)throw Error("checksum disagreement");
 valid.push({name,dir,exe,row,build});save();
 try{const ll=join(dir,"entry.ll");if(!existsSync(ll))cmd(scriptc,["build","entry.mjs","--backend=llvm","--emit=llvm","-o",ll],dir);row.llvmBytes=statSync(ll).size;row.llvmSha256=sha(ll)}catch(e){failure(name,"llvm",e)}
 }catch(e){failure(name,"compile-or-correctness",e)}}
for(let i=0;i<runs;i++){
 const seed=String(42+i%11),args=["bench",n,seed,warmups,reps],ref=reference(args);
 for(const stage of valid.map((_,j)=>valid[(i+j)%valid.length])){try{
  const {name,dir,exe}=stage,start=cmd(exe,["startup"],dir);
  if(start.stdout.trim()!=="ready")throw Error("startup output disagreement");
  const work=cmd(exe,args,dir),data=parse(work);
  const match=isDeepStrictEqual(data.rows.map(x=>[x.name,x.checksum,x.expected]),ref.rows.map(x=>[x.name,x.checksum,x.expected]));
  const peakRSSKiB=Number(data.maxRSS);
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
save();console.log(JSON.stringify({pipelines:Object.fromEntries(Object.entries(result.pipelines).map(([k,v])=>[k,v.summary])),errors:result.errors.map(x=>({name:x.name,phase:x.phase,error:x.error}))},null,2));
if(!Object.values(result.pipelines).some(x=>x.summary?.count===runs))process.exitCode=1;

