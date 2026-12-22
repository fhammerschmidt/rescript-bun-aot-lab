// Rebuild the one published split comparison from the exact two raw artifacts.
// Usage: node docs/generate-render-partial.mjs <first.zip> <second.zip>
import {readFile,mkdir,writeFile,copyFile,mkdtemp} from "node:fs/promises";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
const dir=new URL("./render/",import.meta.url),target=JSON.parse(await readFile(new URL("../benchmarks/current-compiler.json",import.meta.url),"utf8"));
const specs=[
 {profile:"stress",driver:"llvmpipe",run:"51101251584",artifact:"17566760385",sha:"b60b6052f2f35c3a38b7645172a1eda4233a5e2571b924acd3ec830c7466f1a7",head:"09b477d5990697dfff30424d6ef5c6f747f702e0"},
 {profile:"paced",driver:"softpipe",run:"51105152015",artifact:"17569081457",sha:"bf4f1c4d4f33bca8a112a5d85624380d9f692a65225526dd759e488846d60a69",head:"77d2f9cf9810cddd4ad99d1e08637d3f8fd88e64"}
];
const profiles=[{id:"paced",points:2000,frames:90,fps:60,input:true},{id:"stress",points:20000,frames:120,fps:0,input:false}];
const ids=["native-c","node-js-jit","bun-js-jit","bun-js-aot","bun-ts-aot"];
const hash=x=>createHash("sha256").update(x).digest("hex");
const stats=v=>{const a=v.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?{count:a.length,median:a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2,p95:a[Math.ceil(a.length*.95)-1],p99:a[Math.ceil(a.length*.99)-1]}:null;};
const expected=(n,frame,seed)=>{let sum=0;for(let i=0;i<n;i++){const a=(i*277+seed*19)&65535,b=(i*541+seed*31)&65535;sum=(sum+31*(6+(a+frame*(1+i%7))%948)+30+(b+frame*(1+i%5))%492)&0x7fffffff}return sum;};
const summary=Object.fromEntries(ids.map(id=>[id,{}])),profileReceipts={},sourceHashes=new Map();let preflight,screenshot;
for(let i=0;i<specs.length;i++){
 const spec=specs[i],zip=resolve(process.argv[i+2]||"");assert.equal(hash(await readFile(zip)),spec.sha,"artifact digest mismatch");
 const root=await mkdtemp(join(tmpdir(),"render-evidence-"));execFileSync("unzip",["-q",zip,"-d",root]);
 const receipt=JSON.parse(await readFile(join(root,"benchmarks/generated/receipt.json"),"utf8"));
 assert.equal(receipt.commit,target.commit,"compiler preview mismatch");
 const folder=join(root,"render-benchmark/results"),r=JSON.parse(await readFile(join(folder,"results.json"),"utf8"));
 assert.equal(r.runId,spec.run);assert.equal(r.runs,5);assert.deepEqual(r.profiles,profiles);
 assert(r.hardware.renderer.includes("OpenGL renderer string: "+spec.driver),"wrong software renderer");
 assert(r.toolchain.includes("rescript="+target.commit));
 for(const kind of ["js","ts"]){
  const ext=kind==="js"?"mjs":"mts",p="generated/"+kind+"/Scene."+ext,h=hash(await readFile(join(root,"render-benchmark",p)));
  assert(r.toolchain.includes(h+"  "+p),"generated source hash mismatch");
  if(sourceHashes.has(kind))assert.equal(h,sourceHashes.get(kind));else sourceHashes.set(kind,h);
 }
 const p=profiles.find(x=>x.id===spec.profile),eligible=spec.profile==="stress"?ids.slice(0,3):ids;
 const rows=r.raw.filter(x=>x.profile===p.id);assert.equal(rows.length,eligible.length*5);
 for(const id of ids){
  const valid=rows.filter(x=>x.lane===id);
  if(!eligible.includes(id)){
   assert.equal(valid.length,0);assert(r.errors.some(e=>e.lane===id&&e.profile===p.id&&e.error.includes("SIGSEGV")));
   summary[id][p.id]={correct:false,reason:"llvmpipe AOT crash"};continue;
  }
  assert.equal(valid.length,5);assert.deepEqual(valid.map(x=>x.seed).sort((a,b)=>a-b),[42,43,44,45,46]);
  for(const x of valid){
   assert.equal(x.frames,p.frames);assert.equal(x.first,expected(p.points,0,x.seed));assert.equal(x.last,expected(p.points,p.frames-1,x.seed));
   assert(Number.isFinite(x.ttfpMs)&&x.ttfpMs>0&&x.wallMs>=x.ttfpMs);
   assert(x.inputMs===null||p.input&&Number.isFinite(x.inputMs)&&x.inputMs>=0);
   assert.equal(x.frameMs.length,p.frames-1);assert(x.frameMs.every(v=>Number.isFinite(v)&&v>0));
  }
  const intervals=valid.flatMap(x=>x.frameMs);
  summary[id][p.id]={ttfpMs:stats(valid.map(x=>x.ttfpMs)),inputMs:p.input?stats(valid.map(x=>x.inputMs)):null,frameMs:stats(intervals),over20MsPct:100*intervals.filter(x=>x>20).length/intervals.length};
 }
 profileReceipts[p.id]={driver:spec.driver,cpu:r.hardware.cpu,runURL:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/"+spec.run,artifactId:spec.artifact,artifactSha256:spec.sha,head:spec.head};
 if(spec.profile==="stress"){
  const image=await readFile(join(folder,"scene.png"));assert.equal(hash(image),r.screenshot.sha256);assert.equal(image.readUInt32BE(16),960);assert.equal(image.readUInt32BE(20),540);
  await copyFile(join(folder,"scene.png"),new URL("scene.png",dir));screenshot=true;
 }else{
  assert.equal(r.hardware.driver,"softpipe");
  const ll=r.preflight.find(x=>x.driver==="llvmpipe"),soft=r.preflight.find(x=>x.driver==="softpipe");
  assert(ll.standaloneJitControl.ok&&soft.lanes.every(x=>x.ok));
  for(const id of ["bun-js-aot","bun-ts-aot"])assert(ll.lanes.find(x=>x.id===id&&!x.ok&&x.error.includes("SIGSEGV")));
  preflight=r.preflight.map(x=>({driver:x.driver,lanes:x.lanes.map(l=>({id:l.id,ok:l.ok,reason:l.ok?null:l.error?.includes("SIGSEGV")?"SIGSEGV":"Failed to render"})),available:!!x.renderer,standaloneJitOK:x.standaloneJitControl?.ok??null}));
 }
}
await writeFile(new URL("data.json",dir),JSON.stringify({status:"partial",commit:target.commit,runURL:profileReceipts.paced.runURL,runs:5,hardware:{cpu:profileReceipts.paced.cpu,driver:"separate renderers"},profiles,profileReceipts,summary,preflight,screenshot,screenshotProfile:"stress",note:"Two independently validated datasets: paced softpipe run completed all lanes, but its stress phase timed out. The llvmpipe stress run completed C and JIT lanes; both AOT lanes crashed. Compare only within each chart."})+"\n");
