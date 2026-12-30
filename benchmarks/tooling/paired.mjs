import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,readdirSync} from "node:fs";
import {resolve,dirname,join,relative} from "node:path";
import {createHash} from "node:crypto";
import {cpus,platform,arch,totalmem,release} from "node:os";
import {lanes,platforms,edits,testLike,productionRoots,rotate,replaceOnce,validateRows} from "./paired-utils.mjs";

const pins = JSON.parse(readFileSync(new URL("./paired-pins.json",import.meta.url)));
const [original,port,output] = process.argv.slice(2);
assert(original && port && output, "usage: paired.mjs ORIGINAL PORT OUTPUT");
const roots={original:resolve(original),port:resolve(port)}, out=resolve(output);
const smoke=process.env.TOOLING_SMOKE==="1";
assert(smoke || process.versions.node===pins.node);
assert.notEqual(roots.original,roots.port);
mkdirSync(out,{recursive:true});
const sha=b=>createHash("sha256").update(b).digest("hex");
const env={...process.env,CI:"true",NO_COLOR:"1",FORCE_COLOR:"0"};
const result={schema:3,pins,runId:process.env.GITHUB_RUN_ID||null,smoke,samples:smoke?0:pins.samples,hardware:{cpu:cpus()[0]?.model,logical:cpus().length,os:platform(),arch:arch(),memory:totalmem(),release:release()},versions:{outerNode:process.version},scopes:{},controls:[],raw:[]};
const save=()=>writeFileSync(join(out,"paired-results.json"),JSON.stringify(result,null,2)+"\n");
function cmd(lane,exe,args,cwd=roots[lane]) {
  const t=performance.now();
  const p=spawnSync(exe,args,{cwd,env,encoding:"utf8",timeout:240000,maxBuffer:64*1024*1024});
  return {ms:performance.now()-t,status:p.status,signal:p.signal,error:p.error?.message,stdout:p.stdout||"",stderr:p.stderr||""};
}
function ok(p,label) {
  assert.equal(p.status,0,label+"\n"+p.error+"\n"+(p.stdout+p.stderr).slice(0,4000));
  return p.stdout.trim();
}
const pn=(lane,args,cwd)=>cmd(lane,"pnpm",args,cwd);
const ts=(lane,config,extra=[])=>pn(lane,["exec","tsc","--project",config,"--pretty","false","--noEmit",...extra]);
const rs=(args)=>pn("port",["exec","rescript",...args]);
const git=(lane,args)=>ok(cmd(lane,"git",args),args.join(" "));
const tracked={}, files={}, configs={};
const fileHash=(lane,paths)=>{const h=createHash("sha256"); for(const f of paths){h.update(f+"\0");h.update(readFileSync(join(roots[lane],f)));}return h.digest("hex")};
function listGenerated(){
  return ["src","modules","packages"].flatMap(dir=>readdirSync(join(roots.port,dir),{recursive:true}).map(f=>dir+"/"+f)).filter(f=>/\.res\.js$/.test(f)&&!f.includes("/node_modules/")).sort();
}
function emitted(){
  const paths=listGenerated();
  assert.equal(paths.length,pins.port.emittedJS,"production output count");
  return {count:paths.length,sha256:fileHash("port",paths)};
}
function mutate(lane,patches,body){
  const before=patches.map(([f,edit])=>{const path=join(roots[lane],f),bytes=readFileSync(path);return {path,bytes,after:edit(bytes.toString())}});
  try{for(const {path,bytes,after} of before){assert.notEqual(after,bytes.toString());writeFileSync(path,after)}return body()}
  finally{for(const {path,bytes} of before)writeFileSync(path,bytes)}
}
function negative(lane,kind,p,regex){
  assert(p.status!==0&&regex.test(p.stdout+p.stderr),lane+" "+kind+" failed negative control "+(p.stdout+p.stderr).slice(0,1000));
  result.controls.push({lane,kind,status:p.status,detected:true});save();
}
function record(lane,metric,scope,sample,phases,extra={}){
  for(const [phase,p] of Object.entries(phases))ok(p,phase);
  const row={lane,metric,scope,sample,ms:Object.values(phases).reduce((a,p)=>a+p.ms,0),status:0,phases:Object.fromEntries(Object.entries(phases).map(([k,p])=>[k,p.ms])),...extra};
  result.raw.push(row);save();console.log(JSON.stringify(row));
}
const leaf={
  original:[["src/lib/numbers.ts",s=>replaceOnce(s,"  return Math.min(max, Math.max(min, v))","  const clamped = Math.min(max, Math.max(min, v))\n  return clamped")]],
  port:[["src/lib/numbers.res",s=>replaceOnce(s,"=> Math.min(max, Math.max(min, v))","=> {\n  let clamped = Math.min(max, Math.max(min, v))\n  clamped\n}")]]
};
const wide={
  original:[["src/lib/routes/types.ts",s=>replaceOnce(s,"Profile: {name: string; hideBackButton?: boolean; tab?: string}","Profile: {name: string; hideBackButton?: boolean; tab?: string; benchmarkProbe?: boolean}")]],
  port:[["src/lib/routes/CommonRoute.res",s=>replaceOnce(s,"type profile = {name: string, hideBackButton?: bool, tab?: string}","type profile = {name: string, hideBackButton?: bool, tab?: string, benchmarkProbe?: bool}")],["src/lib/routes/types.d.ts",s=>replaceOnce(s,"Profile: {name: string; hideBackButton?: boolean; tab?: string}","Profile: {name: string; hideBackButton?: boolean; tab?: string; benchmarkProbe?: boolean}")]]
};
const cleanRS=()=>ok(rs(["clean"]),"clean ReScript");
const buildRS=()=>rs(["build","--prod","--no-timing"]);
const baseline={};
try{
  for(const lane of lanes){
    const pin=pins[lane];
    const revision=git(lane,["rev-parse","HEAD"]);
    if(!smoke || !pin.tree)assert.equal(revision,pin.commit);
    if(pin.tree)assert.equal(git(lane,["rev-parse","HEAD^{tree}"]),pin.tree);
    assert.equal(git(lane,["status","--porcelain"]),"");
    assert.equal(sha(readFileSync(join(roots[lane],"pnpm-lock.yaml"))),pin.lockSha256);
    const version={node:ok(pn(lane,["exec","node","--version"]),"project node"),pnpm:ok(pn(lane,["--version"]),"pnpm"),ts7:ok(pn(lane,["exec","tsc","--version"]),"TS7"),prettier:ok(pn(lane,["exec","prettier","--version"]),"Prettier")};
    assert.equal(version.node,"v"+pins.projectNode);assert.equal(version.pnpm,pins.pnpm);assert.equal(version.ts7,"Version "+pins.typescript);assert.equal(version.prettier,pins.prettier);
    if(lane==="port"){version.rescript=ok(rs(["--version"]),"ReScript");assert(version.rescript.includes(pins.port.compilerVersion));if(!smoke){cleanRS();ok(buildRS(),"clean production build");}baseline.port=emitted();}
    result.versions[lane]=version;
    tracked[lane]=git(lane,["ls-files","-z","--","src","modules","packages"]).split("\0").filter(f=>/\.(ts|tsx|res|resi)$/.test(f)).sort();
    files[lane]=tracked[lane].filter(f=>!testLike(f));
    result.scopes[lane]={authored:{typescript:files[lane].filter(f=>/\.tsx?$/.test(f)&&!f.endsWith(".d.ts")).length,declarations:files[lane].filter(f=>f.endsWith(".d.ts")).length,rescript:files[lane].filter(f=>f.endsWith(".res")).length,interfaces:files[lane].filter(f=>f.endsWith(".resi")).length,bytes:files[lane].reduce((n,f)=>n+readFileSync(join(roots[lane],f)).length,0),sha256:fileHash(lane,files[lane])},platforms:{}};
    configs[lane]={};
    for(const p of platforms){
      const real="tsconfig.check."+p+".json";
      const full=JSON.parse(ok(ts(lane,real,["--showConfig"]),"real config")).files;
      const config=join(roots[lane],".tooling-scope-"+p+".json");
      assert(!existsSync(config));
      configs[lane][p]=config;
      const filtered=productionRoots(full,lane);
      writeFileSync(config,JSON.stringify({extends:"./"+real,files:filtered,include:[],exclude:[],compilerOptions:{noEmit:true,incremental:false}}));
      const graph=c=>ok(ts(lane,c,["--listFilesOnly","--incremental","false"]),"resolved graph").split("\n").filter(Boolean);
      const realGraph=graph(real),prodGraph=graph(config);
      const reachable=prodGraph.map(f=>relative(roots[lane],f)).filter(f=>!f.startsWith("..")&&!f.includes("node_modules/"));
      const transitiveTestlike=reachable.filter(testLike);
      assert(!transitiveTestlike.some(f=>/\.(test|spec|e2e)\./.test(f)));
      result.scopes[lane].platforms[p]={realRoots:full.length,realProgram:realGraph.length,productionRoots:filtered.length,productionProgram:prodGraph.length,transitiveTestlike};
    }
    save();
  }
  assert.deepEqual(result.scopes,pins.expectedScopes,"source and graph scope drift");
  if(smoke){result.complete=false;save();console.log("Configuration smoke complete; no measured rows");}
  else{
    // Prove each real and filtered TS program detects the error, not merely exits nonzero.
    for(const lane of lanes)for(const p of platforms){
      const path=lane==="original"?"src/lib/numbers.ts":p==="web"?"src/env/index.web.ts":"src/env/index.ts";
      mutate(lane,[[path,s=>s+"\nexport const __benchmarkTypeError: number = 'deliberate negative control'\n"]],()=>{
        for(const [scope,config] of [["real", "tsconfig.check."+p+".json"],["production",configs[lane][p]]])
          negative(lane,"ts-"+scope+"-"+p,ts(lane,config,["--incremental","false"]),/TS2322/);
      });
    }
    for(const [kind,path,edit,diagnostic] of [
      ["leaf","src/lib/numbers.res",s=>s+'\nlet benchmarkTypeError: float = "deliberate negative control"\n',/numbers\.res/],
      ["shared","src/lib/routes/CommonRoute.res",s=>replaceOnce(s,"type profile = {name: string,","type profile = {name: int,"),/DesktopSearch\.res|PostFeedErrorMessage\.res/]
    ]){
      try{mutate("port",[[path,edit]],()=>negative("port","rescript-"+kind,buildRS(),diagnostic));}
      finally{cleanRS();ok(buildRS(),"restore ReScript negative");assert.deepEqual(emitted(),baseline.port);}
    }
    for(let i=0;i<result.samples;i++)for(const lane of rotate(lanes,i)){
      const real={};
      if(lane==="port"){cleanRS();real.rescript=pn(lane,["res:build"]);ok(real.rescript,"production app build");}
      real.typecheck=pn(lane,["typecheck"]);record(lane,"real-project","all",i,real);
      if(lane==="port")cleanRS();
      const prod={};
      if(lane==="port"){prod.rescript=buildRS();ok(prod.rescript,"production compiler");assert.deepEqual(emitted(),baseline.port);}
      for(const p of platforms){prod[p]=ts(lane,configs[lane][p],["--incremental","false"]);ok(prod[p],"production "+p);}
      record(lane,"production-only","all",i,prod);
    }
    for(let i=0;i<result.samples;i++)for(const lane of rotate(lanes,i))for(const scope of edits){
      const info=join(out,"incremental-"+lane+".tsbuildinfo"), flags=["--incremental","--tsBuildInfoFile",info];
      rmSync(info,{force:true});
      if(lane==="port"){cleanRS();ok(buildRS(),"warm ReScript");}
      ok(ts(lane,configs[lane].web,flags),"warm web cache");assert(existsSync(info));
      const measure=()=>{
        const phases={};
        if(lane==="port"){phases.rescript=buildRS();ok(phases.rescript,"incremental ReScript");assert.deepEqual(emitted(),baseline.port);}
        phases.web=ts(lane,configs[lane].web,flags);
        const counts=phases.rescript?.stdout.match(/Compiled (\d+) modules?/);
        record(lane,"incremental",scope,i,phases,{compiledModules:counts?Number(counts[1]):null});
      };
      try{
        if(scope==="no-op")measure();
        else mutate(lane,(scope==="leaf"?leaf:wide)[lane],measure);
      }finally{
        rmSync(info,{force:true});
        if(lane==="port"){cleanRS();ok(buildRS(),"restore edit");assert.deepEqual(emitted(),baseline.port);}
      }
    }
    // Same deterministic whitespace perturbation per authored file. No emitted JS, no tests.
    const emptyIgnore=join(out,"empty-format-ignore");writeFileSync(emptyIgnore,"");
    for(let i=0;i<result.samples;i++)for(const lane of rotate(lanes,i)){
      const copy=join(out,"format-"+lane);rmSync(copy,{recursive:true,force:true});mkdirSync(copy,{recursive:true});
      const dirty=new Map();
      for(const f of files[lane]){
        const dest=join(copy,f),bytes=readFileSync(join(roots[lane],f));
        assert(!bytes.subarray(0,2).equals(Buffer.from("#!")),"unexpected shebang");
        const changed=Buffer.concat([Buffer.from("\n\n"),bytes]);
        mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,changed);dirty.set(f,sha(changed));
      }
      const tsFiles=files[lane].filter(f=>/\.tsx?$/.test(f)),rsFiles=files[lane].filter(f=>/\.resi?$/.test(f));
      const prettier=(check,paths)=>cmd(lane,join(roots[lane],"node_modules/.bin/prettier"),["--config",join(roots[lane],"prettier.config.ts"),"--no-editorconfig","--ignore-path",emptyIgnore,check?"--check":"--write",...paths],copy);
      const formatter=(check,paths)=>rs(["format",...(check?["--check"]:[]),...paths.map(f=>join(copy,f))]);
      const writes={prettier:prettier(false,tsFiles)};
      if(rsFiles.length)writes.rescript=formatter(false,rsFiles);
      const changedFiles=files[lane].filter(f=>sha(readFileSync(join(copy,f)))!==dirty.get(f)).length;
      assert.equal(changedFiles,files[lane].length,"all dirty files must be visited");
      record(lane,"format-write","all",i,writes,{inputFiles:dirty.size,changedFiles});
      for(const [name,paths,fn] of [["prettier",tsFiles,prettier],["rescript",rsFiles,formatter]])if(paths.length){
        const path=join(copy,paths[0]),bytes=readFileSync(path);
        try{writeFileSync(path,Buffer.concat([Buffer.from("\n\n"),bytes]));negative(lane,"format-"+name+"-"+i,fn(true,[paths[0]]),name==="rescript"?/Formatting check failed/:/Code style issues found/);}
        finally{writeFileSync(path,bytes);}
      }
      const checks={prettier:prettier(true,tsFiles)};if(rsFiles.length)checks.rescript=formatter(true,rsFiles);
      record(lane,"format-check","all",i,checks,{inputFiles:dirty.size});
      rmSync(copy,{recursive:true,force:true});
    }
    validateRows(result,pins.samples);
    result.emittedProduction=baseline.port;
  }
}finally{
  for(const lane of lanes){
    for(const config of Object.values(configs[lane]||{}))rmSync(config,{force:true});
    if(files[lane])assert.equal(fileHash(lane,files[lane]),result.scopes[lane].authored.sha256);
    assert.equal(git(lane,["status","--porcelain"]),"","source restore");
  }
  if(baseline.port)assert.deepEqual(emitted(),baseline.port);
}

if(!smoke){result.complete=true;save();}
