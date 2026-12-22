import {spawn,execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFileSync,writeFileSync,mkdirSync,statSync,existsSync} from "node:fs";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {cpus,platform,arch,release} from "node:os";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const here=dirname(fileURLToPath(import.meta.url)),root=dirname(here);
const bun=resolve(process.env.BUN||join(root,".toolchain/bun/package/bin/bun"));
const out=join(here,"results"),exec=promisify(execFile),runs=Number(process.env.RENDER_RUNS||5);
mkdirSync(out,{recursive:true});
const lanes=[
  {id:"native-c",cmd:join(here,"build/native"),args:[]},
  {id:"node-js-jit",cmd:process.execPath,args:[join(here,"driver.mjs")]},
  {id:"bun-js-jit",cmd:bun,args:["run",join(here,"driver.mjs")]},
  {id:"bun-js-aot",cmd:join(here,"build/bun-js-aot"),args:[]},
  {id:"bun-ts-aot",cmd:join(here,"build/bun-ts-aot"),args:[]}
];
const profiles=[
  {id:"paced",points:2000,frames:90,fps:60,input:true},
  {id:"stress",points:20000,frames:120,fps:0,input:false}
];
function expected(count,frame,seed) {
 let checksum=0;
 for(let i=0;i<count;i++){
  const a=(i*277+seed*19)&65535,b=(i*541+seed*31)&65535;
  const x=6+(a+frame*(1+i%7))%948,y=30+(b+frame*(1+i%5))%492;
  checksum=(checksum+31*x+y)&0x7fffffff;
 }
 return checksum;
}
const stats=v=>{
 const xs=v.filter(Number.isFinite).sort((a,b)=>a-b);
 if(!xs.length)return null;
 return {count:xs.length,median:xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2,p95:xs[Math.ceil(xs.length*.95)-1],p99:xs[Math.ceil(xs.length*.99)-1]};
};
async function run(lane,profile,seed,{screenshot=null,driver="llvmpipe",diagnostic=false}={}){
 const start=performance.now();
 const child=spawn(lane.cmd,[...lane.args,...[profile.points,profile.frames,profile.fps,seed].map(String)],{cwd:here,env:{...process.env,...(screenshot?{RENDER_SCREENSHOT:screenshot}:{}),LIBGL_ALWAYS_SOFTWARE:"1",GALLIUM_DRIVER:driver,...(diagnostic?{RENDER_DIAGNOSTICS:"1"}:{})},stdio:["ignore","pipe","pipe"]});
 let buf="",stderr="",firstAt=null,inputSent=null,inputAt=null,inputError=null,firstChecksum=null,data=null,error=null,injection=null;
 const inject=async()=>{
  try{
   const {stdout}=await exec("xdotool",["search","--onlyvisible","--name","^ReScript Render Lab$"],{timeout:1000});
   const id=stdout.trim().split("\n")[0];
   await exec("xdotool",["windowfocus","--sync",id],{timeout:1000});
   inputSent=performance.now();
   await exec("xdotool",["keydown","space"],{timeout:1000});
   await new Promise(resolve=>setTimeout(resolve,70));
   await exec("xdotool",["keyup","space"],{timeout:1000});
  }catch(e){inputError=e.message;}
 };
 child.stdout.setEncoding("utf8");child.stdout.on("data",chunk=>{
  buf+=chunk;let i;
  while((i=buf.indexOf("\n"))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
   if(line.startsWith("FIRST ")&&firstAt===null){firstAt=performance.now();firstChecksum=Number(line.slice(6));if(profile.input)injection=inject();}
   else if(line==="INPUT_RENDERED"&&inputAt===null)inputAt=performance.now();
   else if(line.startsWith("RESULT ")){try{data=JSON.parse(line.slice(7));}catch(e){error=e.message;}}
  }
 });
 child.stderr.setEncoding("utf8");child.stderr.on("data",chunk=>stderr+=chunk);
 const status=await new Promise((ok,reject)=>{const timeout=setTimeout(()=>{child.kill("SIGKILL");},45000);child.once("error",e=>{clearTimeout(timeout);reject(e);});child.once("close",(code,signal)=>{clearTimeout(timeout);ok({code,signal});});});
 if(injection)await injection;
 if(status.code!==0||!data||firstAt===null||error)throw Error(lane.id+" "+JSON.stringify({status,error,stderr:stderr.slice(-4000),stdoutTail:buf.slice(-1000)}));
 assert.equal(data.frames,profile.frames,"wrong frame count");
 assert.equal(data.frameMs.length,profile.frames,"missing frame times");
 assert(data.frameMs.every(x=>Number.isFinite(x)&&x>0),"bad frame times");
 assert.equal(firstChecksum,expected(profile.points,0,seed),"first marker checksum mismatch");
 assert.equal(data.first,firstChecksum,"first result checksum mismatch");
 assert.equal(data.last,expected(profile.points,profile.frames-1,seed),"last checksum mismatch");
 const interval=data.frameMs.slice(1);
 return {lane:lane.id,profile:profile.id,seed,ttfpMs:firstAt-start,inputMs:inputSent!==null&&inputAt!==null&&data.input&&inputAt>=inputSent?inputAt-inputSent:null,inputError,frameMs:interval,first:data.first,last:data.last,frames:data.frames,wallMs:performance.now()-start,...(diagnostic?{stderr}:{} )};
}
// Diagnose native graphics incompatibility before spending an entire run on crashes.
// llvmpipe uses a shader JIT; softpipe is an alternate software renderer.
// Never compare measurements across different drivers.
const preflight=[];
const probe={id:"probe",points:2000,frames:1,fps:0,input:false};
async function probeDriver(driver){
 const record={driver,lanes:[]};
 try{record.renderer=(await exec("glxinfo",["-B"],{timeout:5000,env:{...process.env,LIBGL_ALWAYS_SOFTWARE:"1",GALLIUM_DRIVER:driver}})).stdout;}catch(e){record.error=e.message;preflight.push(record);return record;}
 for(const lane of lanes){
  try{const row=await run(lane,probe,42,{driver,diagnostic:true});record.lanes.push({id:lane.id,ok:true,first:row.first,stderr:row.stderr});}
  catch(e){record.lanes.push({id:lane.id,ok:false,error:e.message});console.error(driver,lane.id,e.message);}
 }
 if(driver==="llvmpipe"&&existsSync(join(here,"build/bun-standalone-jit-control"))){
  try{const row=await run({id:"bun-standalone-jit-control",cmd:join(here,"build/bun-standalone-jit-control"),args:[]},probe,42,{driver,diagnostic:true});record.standaloneJitControl={ok:true,first:row.first,stderr:row.stderr};}
  catch(e){record.standaloneJitControl={ok:false,error:e.message};}
 }
 preflight.push(record);return record;
}
let chosen=await probeDriver("llvmpipe");
if(!lanes.every(l=>chosen.lanes.some(x=>x.id===l.id&&x.ok))){
 const alternate=await probeDriver("softpipe");
 const refs=["native-c","node-js-jit","bun-js-jit"];
 if(refs.every(id=>alternate.lanes.some(x=>x.id===id&&x.ok))&&alternate.lanes.filter(x=>x.ok).length>chosen.lanes.filter(x=>x.ok).length)chosen=alternate;
}
const driver=chosen.driver,eligible=lanes.filter(l=>chosen.lanes.some(x=>x.id===l.id&&x.ok));
const data={date:new Date().toISOString(),hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),arch:arch(),kernel:release(),renderer:chosen.renderer,driver},preflight,eligible:eligible.map(l=>l.id),runId:process.env.GITHUB_RUN_ID||null,runs,profiles,toolchain:readFileSync(join(out,"toolchain.txt"),"utf8"),raw:[],errors:[],summary:{}};
function save(){writeFileSync(join(out,"results.json"),JSON.stringify(data,null,2)+"\n");}
save();
if(!["native-c","node-js-jit","bun-js-jit"].every(id=>eligible.some(l=>l.id===id)))throw Error("required reference lanes could not render");
for(const profile of profiles)for(let i=0;i<runs;i++){
 for(const lane of eligible.map((_,j)=>eligible[(i+j)%eligible.length])){
  try{const row=await run(lane,profile,42+i,{driver});data.raw.push(row);console.log(lane.id,profile.id,i,row.ttfpMs.toFixed(1),row.inputMs?.toFixed(1)??"n/a");}
  catch(e){data.errors.push({lane:lane.id,profile:profile.id,run:i,error:e.message});console.error(e.message);}
  save();
 }
}
for(const lane of lanes){
 data.summary[lane.id]={};
 for(const profile of profiles){
  const rows=data.raw.filter(x=>x.lane===lane.id&&x.profile===profile.id);
  if(rows.length!==runs){data.summary[lane.id][profile.id]={count:rows.length,correct:false,reason:eligible.includes(lane)?"Incomplete measurements":"Graphics preflight failed"};continue;}
  const intervals=rows.flatMap(x=>x.frameMs);
  data.summary[lane.id][profile.id]={count:rows.length,correct:true,ttfpMs:stats(rows.map(x=>x.ttfpMs)),inputMs:profile.input?stats(rows.map(x=>x.inputMs)):null,frameMs:stats(intervals),over20MsPct:100*intervals.filter(x=>x>20).length/intervals.length};
 }
}
const screenshot=join(out,"scene.png");
try{
 await run(lanes[0],{...profiles[0],frames:1,input:false},42,{driver,screenshot});
 const png=readFileSync(screenshot);assert(png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
 assert.equal(png.readUInt32BE(16),960);assert.equal(png.readUInt32BE(20),540);
 data.screenshot={bytes:statSync(screenshot).size,sha256:createHash("sha256").update(png).digest("hex")};
}catch(e){data.errors.push({lane:"native-c",profile:"screenshot",error:e.message});}
save();
console.log(JSON.stringify(data.summary,null,2));
if(data.errors.length||eligible.some(l=>profiles.some(p=>!data.summary[l.id][p.id].correct)))process.exitCode=1;
