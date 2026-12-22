import {spawnSync} from "node:child_process";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
const here=dirname(fileURLToPath(import.meta.url));
if(!process.env.BSC)throw Error("BSC must point to the exact PR-built compiler");
const bsc=resolve(process.env.BSC), generated=join(here,"generated");
const times=[];
for(const [kind,extra] of [["js",[]],["ts",["-bs-emit-ts"]]]){
 const dir=join(generated,kind);mkdirSync(dir,{recursive:true});
 const src=join(dir,"Kernel.res");copyFileSync(join(here,"Kernel.res"),src);
 const args=["-nostdlib","-nopervasives","-bs-project-root",dir,"-bs-package-name","bench","-bs-package-output","esmodule:.:.mjs",...extra,"-o",join(dir,"Kernel.cmj"),src];
 const t=performance.now(),r=spawnSync(bsc,args,{cwd:dir,encoding:"utf8"});
 times.push({kind,wallMs:performance.now()-t,status:r.status,stdout:r.stdout,stderr:r.stderr});
 writeFileSync(join(generated,"emission.json"),JSON.stringify(times,null,2));
 if(r.error||r.status){console.error(r.stdout,r.stderr);process.exit(r.status||1)}
}
const emitted=readFileSync(join(generated,"ts","Kernel.mts"),"utf8");
const target=join(generated,"ts-erased");mkdirSync(target,{recursive:true});
writeFileSync(join(target,"Kernel.mts"),stripTypeScriptTypes(emitted,{mode:"strip"}));
