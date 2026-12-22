import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {benchmarkSchedule,calibrationReceipt,checksumStep,rowsMatchSchedule,bindDriverSchedule,workloadNames} from "./calibration.mjs";
const manifest=JSON.parse(readFileSync(new URL("./calibration.json",import.meta.url),"utf8"));
function withEnv(values,fn){
 const saved=Object.fromEntries(Object.keys(values).map(k=>[k,process.env[k]]));
 for(const [k,v] of Object.entries(values))if(v===undefined)delete process.env[k];else process.env[k]=v;
 try{return fn()}finally{for(const [k,v] of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v}
}
test("calibrated source-run schedule rounds up and uses fixed warmups",()=>withEnv({BENCHMARK_CURRENT:"1",BENCH_CALIBRATED:undefined,REPS:undefined,WARMUPS:undefined},()=>{
 const schedule=benchmarkSchedule({n:20000,warmups:3,repetitions:8});
 assert.deepEqual(calibrationReceipt(),{mode:"calibrated",sourceRun:"51074192706",targetMs:20});
 assert.equal(workloadNames.length,10);
 for(const name of workloadNames){
  const row=manifest.workloads[name],s=schedule[name];
  assert.ok(row.predictedFastestMs>=manifest.targetMs);
  assert.equal(s.repetitions,Math.ceil(row.medianThroughputUnitsPerSec*manifest.targetMs/1000/manifest.n/manifest.rounding)*manifest.rounding);
  assert.equal(s.warmups,manifest.warmupCount);
 }
 assert.throws(()=>benchmarkSchedule({n:19999,warmups:3,repetitions:8}));
 const checked=workloadNames.map(name=>({name,...schedule[name]}));
 assert.equal(rowsMatchSchedule(checked,schedule),true);
 assert.equal(rowsMatchSchedule([],schedule),false);
 checked[0].repetitions--;
 assert.equal(rowsMatchSchedule(checked,schedule),false);
}));
test("short runs retain fixed schedule and native driver does not parse JSON",()=>withEnv({BENCHMARK_CURRENT:"1",BENCH_CALIBRATED:undefined,REPS:"8",WARMUPS:"3"},()=>{
 const schedule=benchmarkSchedule({n:100,warmups:3,repetitions:8});
 assert.equal(calibrationReceipt().mode,"fixed");
 for(const s of Object.values(schedule))assert.deepEqual(s,{warmups:3,repetitions:8});
 const driver=bindDriverSchedule(readFileSync(new URL("./driver.mjs",import.meta.url),"utf8"),schedule);
 assert.ok(!driver.includes("JSON.parse(args[5])"));
 assert.ok(driver.includes("const warmupsFor = name => 3;"));
}));
test("checksum reduction crosses 32-bit boundary without accumulating large intermediate values",()=>{
 let checksum=0,unbounded=0;
 for(let i=0;i<6680;i++){
  const value=1278000.125+(i%1024);
  checksum=checksumStep(checksum,value);unbounded+=value;
  assert.ok(checksum>=0&&checksum<1000000007);
 }
 assert.ok(unbounded>2147483647);
 assert.equal(checksum,unbounded%1000000007);
});
