import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync} from "node:fs";
import {resolve,dirname,join,extname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"../.."),bench=join(root,"benchmarks");
const out=resolve(process.env.PERRY_OUT),perry=resolve(process.env.PERRY);
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
function makeDriver(source,selected){
 // Adapt the driver only: preserve the entire source module byte-for-byte; direct named calls expose native type information.
 const original=readFileSync(join(bench,"driver.mjs"),"utf8");
 const d='import { '+selected.join(", ")+' } from '+JSON.stringify("./kernel"+extname(source))+';\n';
 let body='const args=process.argv.slice(2);\nconst n=Number(args[1]||20000),seed=Number(args[2]||42),warmups=Number(args[3]||3),repetitions=Number(args[4]||8);\n';
 body+='if(args[0]==="startup"){ console.log("ready") } else {\nconst rows=[];\n';
 for(const name of selected){
 body+=' { const expected='+name+'(n,seed); if(args[0]==="check") rows.push({name:'+JSON.stringify(name)+',checksum:expected,expected:expected,elapsedMs:0,throughputUnitsPerSec:0}); else { for(let i=0;i<warmups;i++) '+name+'(n,seed); const t=performance.now(); let checksum=0; for(let i=0;i<repetitions;i++) checksum+='+name+'(n,(seed+i)&1023); const elapsedMs=performance.now()-t; rows.push({name:'+JSON.stringify(name)+',checksum,expected,elapsedMs,throughputUnitsPerSec:n*repetitions*1000/elapsedMs}); } }\n'
 }
 body+='console.log(JSON.stringify({n,seed,warmups,repetitions,rows})); }\n';return d+body;
}

function cmd(command,args,cwd){const r=spawnSync(command,args,{cwd,encoding:"utf8",timeout:180000,maxBuffer:40*1024*1024});if(r.error||r.status)throw Error(JSON.stringify({command,args,status:r.status,error:r.error?.message,stderr:r.stderr,stdout:r.stdout}));return r}
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?files(join(dir,f.name)):[join(dir,f.name)])}
for(const [name,file] of [["typed","ts.mts"],["erased","ts-erased.mts"],["js","js.mjs"]]){
 const dir=join(out,name);mkdirSync(dir,{recursive:true});const source=join(root,"results/exact-51034359004/generated",file),kernel=join(dir,"kernel"+extname(source)),entry=join(dir,"entry.ts"),exe=join(dir,"program");
 copyFileSync(source,kernel);writeFileSync(entry,makeDriver(source,names));
 const b=cmd(perry,["compile",entry,"-o",exe,"--march","native","--no-cache","--trace","llvm","--debug-symbols"],dir);
 writeFileSync(join(dir,"compile.log"),b.stdout+b.stderr);writeFileSync(join(dir,"symbols.txt"),cmd("nm",["-C",exe],dir).stdout);
 const check=cmd(exe,["check","20000","1023"],dir);writeFileSync(join(dir,"check.json"),check.stdout);
 const ll=files(join(dir,".perry-trace")).filter(f=>f.endsWith(".ll"));
 if(!ll.length)throw Error("missing IR");
 const report=ll.map(f=>{const s=readFileSync(f,"utf8");return {path:f,sha256:createHash("sha256").update(s).digest("hex"),lines:s.split("\n").length,definitions:s.split("\n").filter(x=>/^define .*perry_fn_/.test(x)).length,helperCalls:s.split("\n").filter(x=>/\bcall .*@js_/.test(x)).length,integerOps:s.split("\n").filter(x=>/\b(add|sub|mul|and|or|xor|shl|lshr|ashr) i32\b/.test(x)).length,fpOps:s.split("\n").filter(x=>/\b(fadd|fsub|fmul|fdiv) double\b/.test(x)).length}});
 writeFileSync(join(dir,"ir-inventory.json"),JSON.stringify(report,null,2));console.log(name,JSON.stringify(report));
}
