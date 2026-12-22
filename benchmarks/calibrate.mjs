import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(process.argv[2]||"");
if(!process.argv[2])throw Error("usage: node benchmarks/calibrate.mjs <run 51074192706 .work/current>");
const engines=["bun","hermes","perry","scriptc","porffor"];
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
const sourceRun="51074192706",n=20000,targetMs=20,rounding=5,sampleRuns=7,compileTrials=3,warmupCount=50;
const best={},sources={},validLanes=[];
let hardware;
for(const engine of engines){
 const data=readFileSync(join(root,engine,"results.json")),r=JSON.parse(data);
 sources[engine]=createHash("sha256").update(data).digest("hex");
 if(Number(r.settings.n)!==n||Number(r.settings.runs)!==15)throw Error("source is not the expected short run");
 if(hardware&&JSON.stringify(hardware)!==JSON.stringify(r.hardware))throw Error("source files describe different runner hardware");
 hardware=r.hardware;
 for(const [lane,p] of Object.entries(r.pipelines)){
  if(p.correctness?.same!==true||p.summary?.count!==15||r.raw.filter(x=>x.pipeline===lane&&x.measuredChecksumsMatch===true).length!==15)continue;
  validLanes.push(engine+"/"+lane);
  for(const name of names){
   const median=p.summary.throughput?.[name]?.median;
   if(!Number.isFinite(median)||median<=0)throw Error("invalid throughput for "+engine+"/"+lane+"/"+name);
   if(!best[name]||median>best[name].medianThroughputUnitsPerSec)best[name]={engine,lane,medianThroughputUnitsPerSec:median};
  }
 }
}
const workloads=Object.fromEntries(names.map(name=>{
 const prior=best[name];
 const repetitions=Math.ceil(prior.medianThroughputUnitsPerSec*targetMs/1000/n/rounding)*rounding;
 return [name,{...prior,repetitions,warmups:warmupCount,predictedFastestMs:n*repetitions*1000/prior.medianThroughputUnitsPerSec}];
}));
const manifest={schemaVersion:1,sourceRun,sourceUrl:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/"+sourceRun,n,targetMs,rounding,sampleRuns,compileTrials,warmupCount,rule:"ceil(max of valid lanes' prior median throughput × targetSeconds / n / 5) × 5; warmups=50",hardware,sources,validLanes,workloads};
const out=process.argv[3]||fileURLToPath(new URL("calibration.json",import.meta.url));
writeFileSync(out,JSON.stringify(manifest,null,2)+"\n");
