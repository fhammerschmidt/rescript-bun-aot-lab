import * as kernels from "./kernel.mjs";
const args=process.argv.slice(2);
const [, rawN="20000",rawSeed="42",rawWarmups="3",rawReps="8"]=args;
const n=Number(rawN),seed=Number(rawSeed),warmups=Number(rawWarmups),repetitions=Number(rawReps);
if(![n,seed,warmups,repetitions].every(Number.isSafeInteger)||n<1||n>1000000||seed<0||seed>1023||warmups<0||repetitions<1)throw Error("invalid inputs");
// Native runners replace these two accessors with build-time schedule literals.
const warmupsFor = name => args[5] ? JSON.parse(args[5])[name].warmups : warmups;
const repetitionsFor = name => args[5] ? JSON.parse(args[5])[name].repetitions : repetitions;
const names=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
if(args[0]==="startup")console.log("ready");
else{
 const rows=[];
 for(const name of names){
  const fn=kernels[name],expected=fn(n,seed);
  if(args[0]==="check"){rows.push({name,checksum:expected});continue}
  const actualWarmups=warmupsFor(name),actualRepetitions=repetitionsFor(name);
  for(let i=0;i<actualWarmups;i++)fn(n,seed);
  const t=performance.now();let checksum=0;
  // All individual kernels are bounded; reduce the running checksum before
  // a calibrated sample can exceed native signed-32 arithmetic.
  for(let i=0;i<actualRepetitions;i++)checksum=(checksum+fn(n,(seed+i)&1023))%1000000007;
  const elapsedMs=performance.now()-t;
  rows.push({name,checksum,expected,elapsedMs,warmups:actualWarmups,repetitions:actualRepetitions,throughputUnitsPerSec:n*actualRepetitions/elapsedMs*1000});
 }
 console.log(JSON.stringify({n,seed,warmups,repetitions,rows,memory:process.memoryUsage(),maxRSS:process.resourceUsage().maxRSS}));
}
