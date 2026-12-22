import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,statSync} from "node:fs";
import {join,resolve,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {stripTypeScriptTypes} from "node:module";
import {arch,platform,release,cpus} from "node:os";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"../..");
const source=readFileSync(join(root,"results/exact-51034359004/generated/ts.mts"),"utf8");
const ref=await import(pathToFileURL(join(root,"benchmarks/handwritten.ts")));
const work=resolve(process.env.SHERMES_PROBE_OUT||join(root,"benchmarks/static-hermes/.typed-probe"));
const shermes=resolve(process.env.SHERMES||join(root,".toolchain/static-hermes/build/bin/shermes"));
const scopeControl=process.env.SHERMES_SCOPE_CONTROL==="1";
const runs=15,n=scopeControl?1000000:200000,warmups=3,reps=8,checks=[[1,0],[100,13],[1000,42],[20000,1023]];
const groups={
 numeric:["mix","numeric"],
 records:["row","mix","makeRows","records"],
 variants:["action","mix","actionFor","step","variants"],
 ast:["ast","mix","makeAst","evaluate","ast"],
 tail:["mix","loop","tail"],
 closures:["mix","makeValues","checksum","closures"],
 states:["action","state","mix","actionFor","step","applyState","states"],
 options:["nested","mix","wrapped","unwrap","options"],
 collections:["mix","makeValues","checksum","collections"],
 ui:["row","mix","makeRows","reconcile","ui"]
};
const sections=[...source.matchAll(/^export (type|function|const) (\w+)\b/gm)];
function snippet(kind,name){
 const i=sections.findIndex(m=>m[1]===kind&&m[2]===name);
 if(i<0)throw Error("missing "+kind+" "+name);
 return source.slice(sections[i].index+7,sections[i+1]?.index??source.length).trim();
}
function kernel(name){
 // Explicit dependency list; no body edits. The AST workload shares its name
 // with its type, so the first ast entry is the alias, the last the function.
 const aliases=new Set(["row","action","state","nested"]);
 return groups[name].map((x,i)=>snippet(aliases.has(x)||(x==="ast"&&i===0)?"type":"function",x)).join("\n\n");
}
function run(cmd,args){
 const t=performance.now(),p=spawnSync(cmd,args,{encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});
 return {status:p.status,error:p.error?.message,stdout:p.stdout||"",stderr:p.stderr||"",ms:performance.now()-t};
}
const stats=xs=>{const a=xs.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?{count:a.length,median:(a[(a.length-1)>>1]+a[a.length>>1])/2,p95:a[Math.ceil(a.length*.95)-1]}:null};
mkdirSync(work,{recursive:true});
const result={upstream:"d741d1a662e05318f610a23829ffffa97a700b6f",inputCompiler:"d5158ff0ac33987b4d141c6ce06372b7b5807de8",hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),kernel:release(),arch:arch()},settings:{runs,n,warmups,reps,checks,scopeControl},localPreludePatch:process.env.SHERMES_PATCH_TYPED_PRELUDE==="1",kernels:{}};
const save=()=>writeFileSync(join(work,"results.json"),JSON.stringify(result,null,2)+"\n");
for(const name of scopeControl?["numeric"]:Object.keys(groups)){
 const pair=result.kernels[name]={};
 const body=kernel(name);
 const driver=`
function hermesProbeRun() {
  var checks = ${JSON.stringify(checks)};
  var seen = [];
  for (var i = 0; i < checks.length; i++) seen.push(${name}(checks[i][0], checks[i][1]));
  var seed = Date.now() & 1023;
  for (var w=0; w<${warmups}; w++) ${name}(${n},seed);
  var start=Date.now(), sum=0;
  for (var j=0; j<${reps}; j++) sum+=${name}(${n},(seed+j)&1023);
  print(JSON.stringify({seen:seen,seed:seed,sum:sum,ms:Date.now()-start}));
}
hermesProbeRun();
`;
 const entries=[];
 const modes=scopeControl?["typed-wrapped","erased-wrapped","typed-script-wrapped","erased-script-wrapped","typed-wrapped-noinline","erased-wrapped-noinline"]:["typed","erased","erased-static-builtins"];
 for(const mode of modes){
  const typed=mode.startsWith("typed"),dir=join(work,name,mode);mkdirSync(dir,{recursive:true});
  const flags=typed?["-typed","-parse-ts"]:mode==="erased-static-builtins"?["-fstatic-builtins"]:[];
  if(scopeControl){
   flags.push("-fstatic-builtins");
   if(mode.includes("script"))flags.push("-script");
   if(mode.includes("noinline"))flags.push("-fno-inline");
  }
  const entry=join(dir,typed?"entry.ts":"entry.js"),exe=join(dir,"native");
  const code=(typed?body:stripTypeScriptTypes(body,{mode:"strip"}))+driver;
  // Match lexical scope on both inputs; leave generated kernel bodies untouched.
  writeFileSync(entry,scopeControl?'(function () { "use strict";\n'+code+'\n})();\n':code);
  const c=run(shermes,["-O",...flags,entry,"-o",exe]);
  writeFileSync(join(dir,"compile.log"),c.stdout+c.stderr);
  const row=pair[mode]={flags,compile:c,samples:[]};
  if(c.status!==0){save();continue}
  row.bytes=statSync(exe).size;
  const cgen=run(shermes,["-O",...flags,"-emit-c",entry,"-o",join(dir,"generated.c")]);
  row.codegenStatus=cgen.status;
  writeFileSync(join(dir,"emit-c.log"),cgen.stdout+cgen.stderr);
  writeFileSync(join(dir,"file.txt"),run("file",[exe]).stdout);
  writeFileSync(join(dir,"symbols.txt"),run("nm",["-S",exe]).stdout);
  entries.push({dir,exe,row});
 }
 for(let i=0;i<runs;i++)for(const {exe,row,dir} of entries.map((_,j)=>entries[(i+j)%entries.length])){
  const rssFile=join(dir,"rss.txt");
  const p=run("/usr/bin/time",["-f","%M","-o",rssFile,exe]);
  if(p.status!==0){row.samples.push({status:p.status,stderr:p.stderr,stdout:p.stdout});continue}
  try {
   const d=JSON.parse(p.stdout.trim()),correct=checks.map(([len,seed])=>ref[name](len,seed));
   let sum=0;for(let j=0;j<reps;j++)sum+=ref[name](n,(d.seed+j)&1023);
   row.samples.push({...d,wallMs:p.ms,rssKiB:Number(readFileSync(rssFile,"utf8").trim()),correct:JSON.stringify(d.seen)===JSON.stringify(correct)&&d.sum===sum});
  }catch(e){row.samples.push({error:String(e),stdout:p.stdout})}
 }
 for(const row of Object.values(pair)){
  const valid=row.samples.filter(s=>s.correct);
  row.summary={valid:valid.length,throughput:stats(valid.filter(s=>s.ms>0).map(s=>n*reps*1000/s.ms)),wallMs:stats(valid.map(s=>s.wallMs)),rssKiB:stats(valid.map(s=>s.rssKiB))};
 }
 save();
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(result.kernels).map(([k,p])=>[k,Object.fromEntries(Object.entries(p).map(([m,r])=>[m,{compile:r.compile.status,summary:r.summary,diagnostic:r.compile.status===0?null:r.compile.stderr.slice(0,2000)}]))])),null,2));
