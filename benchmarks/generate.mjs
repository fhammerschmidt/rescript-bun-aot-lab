import {spawnSync} from "node:child_process";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {mkdirSync,mkdtempSync,copyFileSync,readFileSync,writeFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
const here=dirname(fileURLToPath(import.meta.url));
if(!process.env.RESCRIPT_CLI)throw Error("RESCRIPT_CLI must point to the exact installed preview");
const cli=resolve(process.env.RESCRIPT_CLI),generated=join(here,"generated");
mkdirSync(generated,{recursive:true});
const projects=mkdtempSync(join(generated,".projects-")),times=[];
const pin=JSON.parse(readFileSync(join(here,"current-compiler.json"),"utf8")).commit.slice(0,7);
for(const [kind,extra] of [["js",{}],["ts",{"compiler-flags":["-bs-emit-ts"]}]]){
 const project=join(projects,kind),src=join(project,"src"),output=join(generated,kind);
 mkdirSync(src,{recursive:true});mkdirSync(output,{recursive:true});
 copyFileSync(join(here,"Kernel.res"),join(src,"Kernel.res"));
 const config={name:"bench",sources:[{dir:"src"}],"package-specs":{module:"esmodule","in-source":true},suffix:".mjs",dependencies:[],...extra};
 writeFileSync(join(project,"rescript.json"),JSON.stringify(config,null,2)+"\n");
 writeFileSync(join(project,"package.json"),JSON.stringify({name:"bench",private:true,type:"module",dependencies:{rescript:"https://pkg.pr.new/rescript@"+pin,"@rescript/runtime":"https://pkg.pr.new/@rescript/runtime@"+pin}},null,2)+"\n");
 const t=performance.now(),r=spawnSync(process.execPath,[cli,"build"],{cwd:project,encoding:"utf8"});
 times.push({kind,config,wallMs:performance.now()-t,status:r.status,stdout:r.stdout,stderr:r.stderr});
 writeFileSync(join(generated,"emission.json"),JSON.stringify(times,null,2));
 if(r.error||r.status){console.error(r.stdout,r.stderr,r.error);process.exit(r.status||1)}
 const file=kind==="js"?"Kernel.mjs":"Kernel.mts";
 copyFileSync(join(src,file),join(output,file));
}
const emitted=readFileSync(join(generated,"ts","Kernel.mts"),"utf8");
const target=join(generated,"ts-erased");mkdirSync(target,{recursive:true});
writeFileSync(join(target,"Kernel.mts"),stripTypeScriptTypes(emitted,{mode:"strip"}));
