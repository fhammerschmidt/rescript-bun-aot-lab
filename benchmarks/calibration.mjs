import {readFileSync} from "node:fs";
const manifest=JSON.parse(readFileSync(new URL("./calibration.json",import.meta.url),"utf8"));
export const workloadNames=Object.keys(manifest.workloads);
export const checksumModulus=1000000007;
export function isCalibrated(){
 if(process.env.BENCH_CALIBRATED==="1")return true;
 if(process.env.BENCH_CALIBRATED==="0")return false;
 return process.env.BENCHMARK_CURRENT==="1"&&!process.env.REPS&&!process.env.WARMUPS;
}
export function benchmarkSchedule({n,warmups,repetitions}){
 const calibrated=isCalibrated();
 if(calibrated&&Number(n)!==manifest.n)throw Error("calibrated schedule requires N="+manifest.n);
 const w=Number(warmups),r=Number(repetitions);
 if(![w,r].every(Number.isSafeInteger)||w<0||r<1)throw Error("invalid fixed schedule");
 return Object.fromEntries(workloadNames.map(name=>[name,calibrated?
 {warmups:manifest.workloads[name].warmups,repetitions:manifest.workloads[name].repetitions}:{warmups:w,repetitions:r}]));
}
export function calibrationReceipt(){
 return isCalibrated()?{mode:"calibrated",sourceRun:manifest.sourceRun,targetMs:manifest.targetMs}:{mode:"fixed",sourceRun:null,targetMs:null};
}
export function rowsMatchSchedule(rows,schedule,selected=workloadNames){
 return Array.isArray(rows)&&rows.length===selected.length&&rows.every((r,i)=>r.name===selected[i]&&schedule[r.name]&&r.warmups===schedule[r.name].warmups&&r.repetitions===schedule[r.name].repetitions);
}
export function checksumStep(acc,next){return (acc+next)%checksumModulus;}
// Keep native AOT driver's source simple: replace the standalone runtime-JSON
// accessors with build-time fixed workload counts (without adding dynamic JSON
// dependencies to the compiled program).
export function bindDriverSchedule(source,schedule){
 for(const [accessor,key] of [["warmupsFor","warmups"],["repetitionsFor","repetitions"]]){
  const marker='const '+accessor+' = name => args[5] ? JSON.parse(args[5])[name].'+key+' : '+key+';';
  if(!source.includes(marker))throw Error("driver schedule marker missing: "+accessor);
  const values=workloadNames.map(name=>schedule[name][key]);
  const fn=values.every(x=>x===values[0])?
   "const "+accessor+" = name => "+values[0]+";":
   "const "+accessor+" = name => { switch(name){ "+workloadNames.map(name=>"case "+JSON.stringify(name)+": return "+schedule[name][key]+";").join(" ")+" default: return 0; } };";
  source=source.replace(marker,fn);
 }
 return source;
}
