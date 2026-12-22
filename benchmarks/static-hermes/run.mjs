import {benchmarkSchedule,calibrationReceipt,rowsMatchSchedule,checksumStep} from "../calibration.mjs";
import {spawn,spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,statSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {join,resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {stripTypeScriptTypes} from "node:module";
import {arch,platform,release,cpus,totalmem} from "node:os";

const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,"../..");
const exact=join(root,"benchmarks/generated");
const work=resolve(process.env.SHERMES_OUT||join(here,".work"));
mkdirSync(work,{recursive:true});
const shermes=resolve(process.env.SHERMES||join(root,".toolchain/static-hermes/build/bin/shermes"));
const runs=Number(process.env.RUNS||15),n=Number(process.env.N||20000),warmups=Number(process.env.WARMUPS||3),repetitions=Number(process.env.REPS||8);
const compileTrials=Number(process.env.COMPILE_TRIALS||5);
if(!Number.isSafeInteger(compileTrials)||compileTrials<1)throw Error("invalid compile trials");
const schedule=benchmarkSchedule({n,warmups,repetitions:repetitions}),calibration=calibrationReceipt();
if(![runs,n,warmups,repetitions].every(Number.isSafeInteger)||runs<1||n<1||n>1e6||warmups<0||repetitions<1)throw Error("invalid configuration");
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
const checks=[[1,0],[100,13],[1000,42],[20000,1023]];
const handwritten=join(root,"benchmarks/handwritten.ts");
const reference=await import(pathToFileURL(handwritten));
const expected=checks.map(([len,seed])=>names.map(name=>({name,checksum:reference[name](len,seed)})));
const results={date:new Date().toISOString(),hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch(),memoryBytes:totalmem()},settings:{runs,n,warmups,repetitions,schedule,calibration,compileTrials,seedPolicy:"Date.now() & 1023; may differ across lanes"},upstream:"d741d1a662e05318f610a23829ffffa97a700b6f",inputCompiler:JSON.parse(readFileSync(join(root,"benchmarks/current-compiler.json"),"utf8")).commit,localPreludePatch:process.env.SHERMES_PATCH_TYPED_PRELUDE==="1",pipelines:{},errors:[],raw:[]};
function save(){writeFileSync(join(work,"results.json"),JSON.stringify(results,null,2)+"\n")}
function cmd(command,args){const t=performance.now(),r=spawnSync(command,args,{encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});const result={wallMs:performance.now()-t,status:r.status,error:r.error?.message,stderr:r.stderr||"",stdout:r.stdout||""};if(r.error||r.status!==0)throw Object.assign(Error(command+" "+args.join(" ")+" failed"),{result});return result}
results.compilerVersion=cmd(shermes,["-version"]).stdout.trim();
const help=cmd(shermes,["-help"]).stdout;
writeFileSync(join(work,"shermes-help.txt"),help);
const sourceHash=source=>createHash("sha256").update(source).digest("hex");
// Strip only export syntax as the engine receives a standalone script. Source-level
// import dependencies are not supported by this thin driver; fail rather than rewrite them.
function flatten(source){
 const text=source.replace(/^export\s*\{[^}]*\}\s*;?/gm,"").replace(/^export (?=(?:type|function|const|let|var)\b)/gm,"");
 if(/^\s*(?:import|export)\s/m.test(text))throw Error("module syntax requires a separate binding adapter");
 return text;
}
const driver='\n' +
 'const hermesBenchKernels = {'+names.join(",")+'};\n'+
 'const hermesBenchNames = '+JSON.stringify(names)+';\n'+
 'const hermesBenchN = '+n+'; const hermesBenchWarmups = '+warmups+'; const hermesBenchRepetitions = '+repetitions+';\n'+
 'const hermesBenchChecks = '+JSON.stringify(checks)+';\n'+
 'const hermesBenchSchedule = '+JSON.stringify(schedule)+';\n'+
 `print("HERMES_BENCH_READY");
const hermesBenchClock=typeof performance!=="undefined"&&typeof performance.now==="function"?()=>performance.now():()=>Date.now();
const hermesBenchClockKind=typeof performance!=="undefined"&&typeof performance.now==="function"?"performance.now":"Date.now";
const hermesBenchSeed=Date.now() & 1023;
const hermesBenchCorrectness=[];
for(const pair of hermesBenchChecks){
 const rows=[];
 for(const name of hermesBenchNames)rows.push({name,checksum:hermesBenchKernels[name](pair[0],pair[1])});
 hermesBenchCorrectness.push(rows);
}
const hermesBenchRows=[];
for(const name of hermesBenchNames){
 const fn=hermesBenchKernels[name],expected=fn(hermesBenchN,hermesBenchSeed);
 const actualWarmups=hermesBenchSchedule[name].warmups,actualRepetitions=hermesBenchSchedule[name].repetitions;
 for(let i=0;i<actualWarmups;i++)fn(hermesBenchN,hermesBenchSeed);
 const t=hermesBenchClock();let checksum=0;
 for(let i=0;i<actualRepetitions;i++)checksum=(checksum+fn(hermesBenchN,(hermesBenchSeed+i)&1023))%1000000007;
 const elapsedMs=hermesBenchClock()-t;
 hermesBenchRows.push({name,checksum,expected,elapsedMs,warmups:actualWarmups,repetitions:actualRepetitions,throughputUnitsPerSec:elapsedMs>0?hermesBenchN*actualRepetitions/elapsedMs*1000:null});
}
print(JSON.stringify({n:hermesBenchN,seed:hermesBenchSeed,warmups:hermesBenchWarmups,repetitions:hermesBenchRepetitions,clock:hermesBenchClockKind,correctness:hermesBenchCorrectness,rows:hermesBenchRows}));
`;
const stages=[
 {name:"rescript-js-aot",file:process.env.RES_JS||join(exact,"js/Kernel.mjs"),flags:[],strip:false,label:"ordinary emitted JS"},
 {name:"handwritten-ts-erased-js-aot",file:handwritten,flags:[],strip:true,label:"handwritten TypeScript, erased by Node"},
 {name:"rescript-ts-erased-js-aot",file:process.env.RES_ERASED||join(exact,"ts-erased/Kernel.mts"),flags:[],strip:false,label:"same-body annotation-erased ReScript output"},
 {name:"rescript-ts-hermes-transform-aot",file:process.env.RES_TS||join(exact,"ts/Kernel.mts"),flags:["-transform-ts"],strip:false,label:"actual TS source, Hermes strips types (not typed AOT)"}
];
if(process.env.JS_BASELINES==="1"){
 const prepared=process.env.HANDWRITTEN_ERASED||join(root,"benchmarks/.handwritten/handwritten-erased.ts");
 const stage=stages.find(x=>x.name==="handwritten-ts-erased-js-aot");
 stage.file=prepared;stage.strip=false;stage.label="same handwritten TS body, physical annotation erasure";
 stages.push({name:"handwritten-js-aot",file:join(root,"benchmarks/handwritten-js.mjs"),flags:[],strip:false,label:"independently authored idiomatic JavaScript"});
}
if(process.env.SHERMES_TYPED==="1"){
 stages.push(
  {name:"rescript-ts-typed-aot",file:process.env.RES_TS||join(exact,"ts/Kernel.mts"),flags:["-typed","-parse-ts"],strip:false,label:"actual emitted TypeScript in sound typed mode"},
  {name:"rescript-ts-erased-static-builtins-aot",file:process.env.RES_ERASED||join(exact,"ts-erased/Kernel.mts"),flags:["-fstatic-builtins"],strip:false,label:"same-body erased with typed default static builtins"},
  {name:"handwritten-ts-typed-aot",file:handwritten,flags:["-typed","-parse-ts"],strip:false,label:"handwritten TypeScript in sound typed mode"}
 );
}
const ready=[];
for(const stage of stages){
 if(process.env.BENCHMARK_CURRENT==="1" && ["rescript-ts-erased-static-builtins-aot","rescript-ts-hermes-transform-aot","handwritten-ts-erased-js-aot"].includes(stage.name))continue;
 const dir=join(work,stage.name);mkdirSync(dir,{recursive:true});
 try{
  const source=readFileSync(stage.file,"utf8");
  const input=flatten(stage.strip?stripTypeScriptTypes(source,{mode:"strip"}):source)+driver;
  const entry=join(dir,stage.flags.length?"entry.ts":"entry.js");
  writeFileSync(entry,input);
  const exe=join(dir,"program");
  const row={label:stage.label,sourceHash:sourceHash(source),standaloneHash:sourceHash(input),flags:stage.flags,compileTrialsMs:[]};
  const build=cmd(shermes,["-O",...stage.flags,entry,"-o",exe]);
  row.compileTrialsMs.push(build.wallMs);row.executableBytes=statSync(exe).size;
  writeFileSync(join(dir,"compile.log"),build.stdout+build.stderr);
  writeFileSync(join(dir,"file.txt"),cmd("file",[exe]).stdout);
  writeFileSync(join(dir,"ldd.txt"),spawnSync("ldd",[exe],{encoding:"utf8"}).stdout||"");
  // An emitted C listing is an actual compiler-output receipt, never inferred
  // from runtime performance. Keep it in the CI artifact rather than git.
  try {const c=cmd(shermes,["-O",...stage.flags,"-emit-c",entry,"-o",join(dir,"generated.c")]);writeFileSync(join(dir,"emit-c.log"),c.stdout+c.stderr)}catch(e){row.codegenError=e.result}
  writeFileSync(join(dir,"symbols.txt"),spawnSync("nm",["-S",exe],{encoding:"utf8",maxBuffer:40*1024*1024}).stdout||"");
  results.pipelines[stage.name]=row;
  ready.push({stage,row,entry,exe,dir});
 }catch(e){results.errors.push({name:stage.name,error:String(e),...e.result})}
 save();
}
function runNative(exe,rssPath){
 return new Promise((ok,fail)=>{
  const t=performance.now();let stdout="",stderr="",readyMs;
  // GNU time samples peak RSS in KiB. Readiness is wall time to a printed
  // sentinel; stdout buffering may confound this, so retain observed chunks.
  const child=spawn("/usr/bin/time",["-f","%M","-o",rssPath,exe],{stdio:["ignore","pipe","pipe"]});
  let timer=setTimeout(()=>{child.kill("SIGKILL");fail(Error("native timeout"))},180000);
  child.stdout.on("data",chunk=>{stdout+=chunk;if(readyMs===undefined&&stdout.includes("HERMES_BENCH_READY\n"))readyMs=performance.now()-t;});
  child.stderr.on("data",chunk=>stderr+=chunk);
  child.on("error",err=>{clearTimeout(timer);fail(err)});
  child.on("close",status=>{
   clearTimeout(timer);
   if(status!==0)return fail(Object.assign(Error("native process failed"),{result:{status,stdout,stderr}}));
   try{
    const line=stdout.split("\n").find(x=>x.startsWith("{"));
    if(!line)throw Error("missing native benchmark JSON");
    const result=JSON.parse(line),rss=Number(readFileSync(rssPath,"utf8").trim());
    ok({readyMs,wallMs:performance.now()-t,maxRSSKiB:rss,stderr,...result});
   }catch(e){fail(Object.assign(e,{result:{status,stdout,stderr}}))}
  });
 });
}
const eligible=[];
for(const s of ready){
 try{
  const data=await runNative(s.exe,join(s.dir,"rss-check.txt"));
  const same=JSON.stringify(data.correctness)===JSON.stringify(expected);
  s.row.correctness={same,inputs:checks,actual:data.correctness};
  if(!same)throw Error("checksum mismatch");
  eligible.push(s);
 }catch(e){results.errors.push({name:s.stage.name,error:String(e),...e.result})}
 save();
}
for(let i=0;i<runs;i++){
 for(const s of eligible.map((_,j)=>eligible[(i+j)%eligible.length])){
  try{
   const data=await runNative(s.exe,join(s.dir,"rss-"+i+".txt"));
   const measured=names.map(name=>{let checksum=0;for(let j=0;j<schedule[name].repetitions;j++)checksum=checksumStep(checksum,reference[name](n,(data.seed+j)&1023));return checksum});
   const valid=rowsMatchSchedule(data.rows,schedule)&&data.rows.every(x=>Number.isFinite(x.elapsedMs)&&x.elapsedMs>0&&Number.isFinite(x.throughputUnitsPerSec))&&JSON.stringify(data.correctness)===JSON.stringify(expected)&&JSON.stringify(data.rows.map(x=>x.checksum))===JSON.stringify(measured);
   results.raw.push({pipeline:s.stage.name,run:i,measuredChecksumsMatch:valid,...data});
   if(!valid)results.errors.push({name:s.stage.name,run:i,error:"measured checksum mismatch"});
  }catch(e){results.errors.push({name:s.stage.name,run:i,error:String(e),...e.result})}
 }
 save();
}
function stats(v){const xs=v.filter(x=>typeof x==="number"&&Number.isFinite(x)).sort((a,b)=>a-b);return xs.length?{count:xs.length,median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1]}:null}
for(const s of eligible){
 for(let trial=1;trial<compileTrials;trial++){
  try{const r=cmd(shermes,["-O",...s.stage.flags,s.entry,"-o",s.exe+".repeat"]);s.row.compileTrialsMs.push(r.wallMs)}catch(e){results.errors.push({name:s.stage.name,error:String(e),...e.result});break}
 }
 const rows=results.raw.filter(x=>x.pipeline===s.stage.name&&x.measuredChecksumsMatch);
 s.row.summary={count:rows.length,compileMs:stats(s.row.compileTrialsMs),readyMs:stats(rows.map(x=>x.readyMs)),processWallMs:stats(rows.map(x=>x.wallMs)),maxRSSKiB:stats(rows.map(x=>x.maxRSSKiB)),throughput:Object.fromEntries(names.map(name=>[name,stats(rows.map(x=>x.rows.find(r=>r.name===name).throughputUnitsPerSec))]))};
}
save();console.log(JSON.stringify({pipelines:results.pipelines,errors:results.errors},null,2));
if(!eligible.some(s=>s.stage.name==="rescript-js-aot" && s.row.summary.count===runs))process.exitCode=1;
