import {readFile,writeFile,copyFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
const dir=new URL("./render/",import.meta.url),target=JSON.parse(await readFile(new URL("../benchmarks/current-compiler.json",import.meta.url),"utf8"));
const [root,runURL]=process.argv.slice(2);
if(!root||root==="--pending"){
 const saved=await readFile(new URL("data.json",dir),"utf8").then(JSON.parse,()=>null);
 // A pinned, verified partial snapshot is legitimate when no newer successful run exists.
 if(saved&&["complete","partial"].includes(saved.status)&&saved.commit===target.commit&&(!runURL||saved.runURL?.endsWith("/"+runURL))){console.log("Retaining pinned verified render snapshot");process.exit(0);}
 await writeFile(new URL("data.json",dir),JSON.stringify({status:"pending",note:"No verified render artifact for this compiler yet."})+"\n");process.exit(0);
}
const receipt=JSON.parse(await readFile(path.join(root,"benchmarks/generated/receipt.json"),"utf8"));
if(receipt.commit!==target.commit){await writeFile(new URL("data.json",dir),JSON.stringify({status:"pending",note:"The current compiler has not completed this graphical benchmark yet."})+"\n");process.exit(0);}
const folder=path.join(root,"render-benchmark/results"),r=JSON.parse(await readFile(path.join(folder,"results.json"),"utf8"));
assert(runURL?.endsWith("/"+r.runId),"wrong render run");
assert.equal(r.runs,5);
assert.equal(r.errors.length,0);
assert(r.hardware.renderer&&r.hardware.cpu,"renderer receipt missing");
assert(r.toolchain.includes("rescript="+receipt.commit),"wrong compiler");
const hash=x=>createHash("sha256").update(x).digest("hex");
for(const kind of ["js","ts"]){
 const ext=kind==="js"?"mjs":"mts",p="generated/"+kind+"/Scene."+ext;
 assert(r.toolchain.includes(hash(await readFile(path.join(root,"render-benchmark",p)))+"  "+p),"generated source hash mismatch");
}
const ids=["native-c","node-js-jit","bun-js-jit","bun-js-aot","bun-ts-aot"];
const profiles=[{id:"paced",points:2000,frames:90,fps:60,input:true},{id:"stress",points:20000,frames:120,fps:0,input:false}];
assert.deepEqual(r.profiles,profiles);
assert(Array.isArray(r.preflight)&&r.preflight.length>=1);
const chosen=r.preflight.find(x=>x.driver===r.hardware.driver);
assert(chosen?.renderer===r.hardware.renderer,"selected renderer missing from preflight");
const eligible=ids.filter(id=>chosen.lanes.some(x=>x.id===id&&x.ok));
assert.deepEqual(r.eligible,eligible);
assert(["native-c","node-js-jit","bun-js-jit"].every(id=>eligible.includes(id)),"reference launch failed");
assert.equal(r.raw.length,eligible.length*r.runs*profiles.length);
for(const id of ids)assert(chosen.lanes.some(x=>x.id===id&&(x.ok||typeof x.error==="string")),"missing preflight receipt");
const preflight=r.preflight.map(x=>({driver:x.driver,lanes:x.lanes.map(l=>({id:l.id,ok:l.ok,reason:l.ok?null:l.error?.includes("SIGSEGV")?"SIGSEGV":"Failed to render"})),available:!!x.renderer}));
const expected=(n,frame,seed)=>{let sum=0;for(let i=0;i<n;i++){const a=(i*277+seed*19)&65535,b=(i*541+seed*31)&65535;sum=(sum+31*(6+(a+frame*(1+i%7))%948)+30+(b+frame*(1+i%5))%492)&0x7fffffff}return sum;};
const stats=v=>{const a=v.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?{count:a.length,median:a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2,p95:a[Math.ceil(a.length*.95)-1],p99:a[Math.ceil(a.length*.99)-1]}:null;};
const summary={};
for(const id of ids){
 summary[id]={};
 for(const p of profiles){
  const rows=r.raw.filter(x=>x.lane===id&&x.profile===p.id);
  if(!eligible.includes(id)){assert.equal(rows.length,0);summary[id][p.id]={correct:false,reason:"Graphics preflight failed"};continue;}
  assert.equal(rows.length,r.runs);
  assert.deepEqual(rows.map(x=>x.seed).sort((a,b)=>a-b),[42,43,44,45,46]);
  for(const x of rows){
   assert.equal(x.frames,p.frames);assert.equal(x.first,expected(p.points,0,x.seed));assert.equal(x.last,expected(p.points,p.frames-1,x.seed));
   assert(Number.isFinite(x.ttfpMs)&&x.ttfpMs>0&&x.wallMs>=x.ttfpMs);
   assert(x.inputMs===null||p.input&&Number.isFinite(x.inputMs)&&x.inputMs>=0);
   assert.equal(x.frameMs.length,p.frames-1);assert(x.frameMs.every(v=>Number.isFinite(v)&&v>0));
  }
  const intervals=rows.flatMap(x=>x.frameMs);
  summary[id][p.id]={ttfpMs:stats(rows.map(x=>x.ttfpMs)),inputMs:p.input?stats(rows.map(x=>x.inputMs)):null,frameMs:stats(intervals),over20MsPct:100*intervals.filter(x=>x>20).length/intervals.length};
 }
}
const image=await readFile(path.join(folder,"scene.png"));
assert.equal(hash(image),r.screenshot.sha256);assert.equal(image.readUInt32BE(16),960);assert.equal(image.readUInt32BE(20),540);
await copyFile(path.join(folder,"scene.png"),new URL("scene.png",dir));
await writeFile(new URL("data.json",dir),JSON.stringify({status:"complete",commit:receipt.commit,runURL,runs:r.runs,hardware:r.hardware,profiles,summary,preflight,screenshot:true})+"\n");
