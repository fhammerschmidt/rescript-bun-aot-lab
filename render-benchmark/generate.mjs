import {spawnSync} from "node:child_process";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from "node:fs";
const here=dirname(fileURLToPath(import.meta.url));
if(!process.env.BSC)throw Error("BSC must point to the exact preview compiler");
for(const [kind,extra] of [["js",[]],["ts",["-bs-emit-ts"]]]){
  const dir=join(here,"generated",kind);mkdirSync(dir,{recursive:true});
  const src=join(dir,"Scene.res");copyFileSync(join(here,"Scene.res"),src);
  const args=["-nostdlib","-nopervasives","-bs-project-root",dir,"-bs-package-name","render-lab","-bs-package-output","esmodule:.:.mjs",...extra,"-o",join(dir,"Scene.cmj"),src];
  const r=spawnSync(resolve(process.env.BSC),args,{cwd:dir,stdio:"inherit"});
  if(r.error||r.status)throw Error(r.error?.message||"compiler failed");
}
writeFileSync(join(here,"driver-ts.mjs"),readFileSync(join(here,"driver.mjs"),"utf8").replace("generated/js/Scene.mjs","generated/ts/Scene.mts"));
