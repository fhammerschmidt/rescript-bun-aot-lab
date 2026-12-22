import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,readdirSync} from "node:fs";
import {resolve,dirname,join} from "node:path";
import {createHash} from "node:crypto";
import {cpus,platform,arch,totalmem} from "node:os";

const pins=JSON.parse(readFileSync(new URL("./pins.json",import.meta.url)));
const root=resolve(process.argv[2]||"."),out=resolve(process.argv[3]||"tooling-results");
const samples=Number(process.env.SAMPLES||pins.samples);
assert(Number.isInteger(samples)&&samples>0&&samples<=10);
mkdirSync(out,{recursive:true});
const sha=data=>createHash("sha256").update(data).digest("hex");
const bin=name=>join(root,"node_modules/.bin",name);
const bun=resolve(process.env.BUN||"bun");
const baseEnv={...process.env,CI:"true",NO_COLOR:"1",FORCE_COLOR:"0"};
function command(exe,args,cwd=root){
 const t=performance.now();
 const p=spawnSync(exe,args,{cwd,env:baseEnv,encoding:"utf8",timeout:240000,maxBuffer:64*1024*1024});
 return {ms:performance.now()-t,status:p.status,signal:p.signal,error:p.error?.message,stdout:p.stdout||"",stderr:p.stderr||""};
}
function ok(p,label){assert.equal(p.status,0,label+": "+p.stderr.slice(0,2000)+p.stdout.slice(0,2000));return p.stdout.trim()}
const fileList=process.env.BASELINE_FILE_LIST;
const revision=fileList?pins.upstream.commit:ok(command("git",["rev-parse","HEAD"]),"checkout revision");
assert.equal(revision,pins.upstream.commit,"wrong upstream revision");
const files=(fileList?readFileSync(fileList,"utf8").trim().split("\n"):ok(command("git",["ls-files","-z","--","src","modules"]),"tracked files").split("\0")).filter(f=>/\.(ts|tsx)$/.test(f)).sort();
assert(files.length>2000&&files.every(f=>existsSync(join(root,f))),"source scope");
const impl=files.filter(f=>!f.endsWith(".d.ts"));
const sourceSha=()=>{const h=createHash("sha256");for(const f of files){h.update(f+"\0");h.update(readFileSync(join(root,f)));}return h.digest("hex")};
const initialHash=sourceSha();
assert.equal(files.length,pins.upstream.files);assert.equal(impl.length,pins.upstream.implementations);assert.equal(initialHash,pins.upstream.sourceSha256);assert.equal(sha(readFileSync(join(root,"pnpm-lock.yaml"))),pins.upstream.lockSha256);
assert.equal(process.versions.node,pins.node);
const version={ts7:ok(command(bin("tsc"),["--version"]),"TS7"),ts6:ok(command(bin("tsc6"),["--version"]),"TS6"),bun:ok(command(bun,["--revision"]),"Bun"),prettier:ok(command(bin("prettier"),["--version"]),"Prettier")};
assert.equal(version.ts7,"Version "+pins.typescript);assert.equal(version.ts6,"Version "+pins.typescript6);assert.equal(version.bun,pins.bun);assert.equal(version.prettier,pins.prettier);
const result={schema:2,upstream:pins.upstream,port:pins.port,source:{files:files.length,implementations:impl.length,sha256:initialHash,lockSha256:sha(readFileSync(join(root,"pnpm-lock.yaml"))),localArchive:!!fileList},versions:{...version,node:process.version,pnpm:pins.pnpm},hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),arch:arch(),memory:totalmem()},runId:process.env.GITHUB_RUN_ID||null,samples,raw:[],controls:[]};
const save=()=>writeFileSync(join(out,"results.json"),JSON.stringify(result,null,2)+"\n");
save();
const tools={ts7:[bin("tsc"),[]],bun:[bun,["check","--no-script"]],ts6:[bin("tsc6"),[]]};
const kinds=Object.keys(tools),platforms=["ios","android","web"];
const rotate=(xs,i)=>xs.map((_,j)=>xs[(i+j)%xs.length]);
function check(kind,which,extra=[]){
 const [exe,args]=tools[kind];
 return command(exe,[...args,"--project",`tsconfig.check.${which}.json`,"--pretty","false","--noEmit",...extra]);
}
function record(metric,tool,scope,sample,p,extra={}){
 const row={metric,tool,scope,sample,ms:p.ms,status:p.status,signal:p.signal,error:p.error,valid:p.status===0,...extra};
 if(metric==="transpile"&&p.stderr)row.warning=p.stderr.slice(0,3000);
 if(p.status!==0)row.diagnostic=(p.stdout+"\n"+p.stderr).slice(0,3000);
 const fileCount=(p.stdout+"\n"+p.stderr).match(/No type errors in ([\d,]+) files/);
 if(fileCount)row.checkedFiles=Number(fileCount[1].replaceAll(",",""));
 result.raw.push(row);save();console.log(JSON.stringify(row));
 return row;
}
const leaf="src/lib/numbers.ts",wide="src/lib/routes/types.ts";
function mutate(path,edit,fn){
 const full=join(root,path),before=readFileSync(full);
 const after=edit(before.toString("utf8"));assert.notEqual(after,before.toString("utf8"));
 writeFileSync(full,after);
 try{return fn()}finally{writeFileSync(full,before)}
}
function replaceOnce(s,a,b){assert.equal(s.split(a).length,2,"edit anchor: "+a);return s.replace(a,b)}
// A deliberate, isolated type error proves each tool includes a common app file.
mutate(leaf,s=>s+"\nexport const __benchmarkTypeError: number = 'deliberate negative control'\n",()=>{
 for(const which of platforms)for(const kind of kinds){
  const p=check(kind,which,["--incremental","false"]);
  const detected=p.status!==0&&/numbers\.ts/.test(p.stdout+p.stderr)&&/TS2322/.test(p.stdout+p.stderr);
  result.controls.push({tool:kind,platform:which,detected,status:p.status});save();
  assert(detected,`${kind} ${which}: type-error control not detected\n${p.stdout.slice(0,1000)}${p.stderr.slice(0,1000)}`);
 }
});
for(let i=0;i<samples;i++)for(const which of platforms)for(const kind of rotate(kinds,i)){
 const p=check(kind,which,["--incremental","false"]);
 record("typecheck-clean",kind,which,i,p);
 assert.equal(p.status,0,`${kind} ${which}: clean typecheck failed`);
}
// Each incremental sample gets its own fresh cache. The implementation and
// public type edits preserve program behavior; the warm cache is not timed.
const edits=[
 ["leaf implementation",leaf,s=>replaceOnce(s,"  return Math.min(max, Math.max(min, v))","  const clamped = Math.min(max, Math.max(min, v))\n  return clamped")],
 ["shared public type",wide,s=>replaceOnce(s,"Profile: {name: string; hideBackButton?: boolean; tab?: string}","Profile: {name: string; hideBackButton?: boolean; tab?: string; benchmarkProbe?: boolean}")],
];
for(let i=0;i<samples;i++)for(const kind of rotate(kinds,i))for(const [scope,path,edit] of edits){
 const cache=join(out,`cache-${kind}-${i}-${scope.startsWith("leaf")?"leaf":"type"}`);
 mkdirSync(cache,{recursive:true});
 const info=join(cache,"project.tsbuildinfo"),flags=["--incremental","--tsBuildInfoFile",info];
 ok(check(kind,"web",flags),"warm incremental cache");
 assert(readdirSync(cache).some(f=>f.endsWith(".tsbuildinfo")),"missing incremental cache");
 const p=mutate(path,edit,()=>check(kind,"web",flags));
 record("typecheck-edit",kind,scope,i,p,{platform:"web"});
 assert.equal(p.status,0,"incremental edit should typecheck");
 rmSync(cache,{recursive:true,force:true});
}
assert.equal(sourceSha(),initialHash,"source restoration failed");
// Non-bundling transpilation of all tracked implementation files. It does NOT
// perform Metro transforms, resolve platform modules or make a runnable bundle.
for(let i=0;i<samples;i++){
 const dest=join(out,"emit");rmSync(dest,{recursive:true,force:true});
 const p=command(bun,["build","--no-bundle","--root",".","--target","browser","--outdir",dest,...impl]);
 const emitted=existsSync(dest)?readdirSync(dest,{recursive:true}).filter(x=>x.endsWith(".js")||x.endsWith(".jsx")).length:0;
 record("transpile", "bun","tracked implementation files",i,p,{inputFiles:impl.length,emittedFiles:emitted});
 assert.equal(p.status,0);assert(emitted>=impl.length*0.99,"emission coverage");
 rmSync(dest,{recursive:true,force:true});
}
const formatters={prettier:[bin("prettier"),["--config",join(root,"prettier.config.ts"),"--no-editorconfig"]],bun:[bun,["fmt","--no-script","--no-config","--no-editorconfig","--no-semi","--single-quote","--no-bracket-spacing","--bracket-same-line","--arrow-parens=avoid","--trailing-comma=all"]]};
const ignore=join(out,"empty-format-ignore");writeFileSync(ignore,"");
const formatArgs=(kind,check)=>[...formatters[kind][1],"--ignore-path",ignore,...(check?["--check"]:kind==="prettier"?["--write"]:[])];
// Prepare the same nontrivial, syntactically valid alternate-style worktree
// outside the timed interval: flip common formatting choices using Prettier.
const seedDir=join(out,"format-seed");rmSync(seedDir,{recursive:true,force:true});mkdirSync(seedDir,{recursive:true});
for(const f of files){const dest=join(seedDir,f);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,readFileSync(join(root,f)));}
ok(command(bin("prettier"),["--config",join(root,"prettier.config.ts"),"--no-editorconfig","--ignore-path",ignore,"--semi","--no-single-quote","--bracket-spacing","--arrow-parens","always","--no-bracket-same-line","--write",...files],seedDir),"prepare alternate style");
const alternateFiles=files.filter(f=>sha(readFileSync(join(seedDir,f)))!==sha(readFileSync(join(root,f)))).length;
assert(alternateFiles>=files.length*.9,"Not enough source files changed style");
for(let i=0;i<samples;i++)for(const kind of rotate(Object.keys(formatters),i)){
 const [exe]=formatters[kind],copy=join(out,"format-copy");rmSync(copy,{recursive:true,force:true});mkdirSync(copy,{recursive:true});
 // Both formatters see the same intentionally unformatted input bytes.
 const dirty=new Map();let dirtyFiles=0;
 for(const f of files){
  const dest=join(copy,f),source=readFileSync(join(seedDir,f));
  const content=source[0]===35&&source[1]===33?source:Buffer.concat([Buffer.from("\n\n"),source]);
  if(content!==source)dirtyFiles++;
  mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,content);dirty.set(f,sha(content));
 }
 const p=command(exe,[...formatArgs(kind,false),...files],copy);
 const changedFiles=files.filter(f=>sha(readFileSync(join(copy,f)))!==dirty.get(f)).length;
 record("format-write",kind,"same dirty source",i,p,{inputFiles:files.length,dirtyFiles,changedFiles,alternateFiles});
 assert.equal(p.status,0,"format write failed");
 assert(changedFiles>=dirtyFiles,"formatter skipped deliberately dirty files: "+changedFiles+"/"+dirtyFiles);
 // A clean check must reject a deliberately dirty file, including in an ignored parent.
 const probe=join(copy,leaf),formatted=readFileSync(probe);
 writeFileSync(probe,Buffer.concat([Buffer.from("\n\n"),formatted]));
 try{const invalid=command(exe,[...formatArgs(kind,true),probe],copy);assert.equal(invalid.status,1,"formatter check did not detect dirty file");}finally{writeFileSync(probe,formatted)}
 const q=command(exe,[...formatArgs(kind,true),...files],copy);
 record("format-clean-check",kind,"own formatted source",i,q,{inputFiles:files.length,dirtyControlDetected:true});
 assert.equal(q.status,0,"formatter output is not clean");
 rmSync(copy,{recursive:true,force:true});
}
rmSync(seedDir,{recursive:true,force:true});
assert.equal(sourceSha(),initialHash);
result.complete=true;save();
