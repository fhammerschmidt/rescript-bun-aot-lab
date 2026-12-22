// Run from the repository root with Node.js. Uses only committed run summaries.
import { readFile,writeFile } from "node:fs/promises";
const defs = [
  [
    "exact-51034359004",
    "Bun",
    "Bun · Run A",
    "Bun 1.5.0 — runner A",
    [
      "rescript-ts-aot",
      "rescript-ts-erased-aot"
    ],
    "Exact ReScript experimental TypeScript backend. Same-body erased pipeline physically removes type annotations; internal erasure is a separate Bun control. Startup and RSS use process-level measurement. Compare only within this run."
  ],
  [
    "exact-51038193736",
    "Bun",
    "Bun · Run B",
    "Bun 1.5.0 — runner B",
    [
      "rescript-ts-aot",
      "rescript-ts-erased-aot"
    ],
    "Second exact-backend run, different CPU model. Same compiler pipeline, workload and protocol; absolute values are not a replication on identical hardware."
  ],
  [
    "porffor-51039915836",
    "Porffor",
    "Porffor",
    "Porffor alpha 28 — native",
    [
      "rescript-ts",
      "rescript-ts-erased"
    ],
    "Native AOT executables compiled through Porffor. Initial run. Same-body numeric machine-code comparison shows different emitted static instructions (99 vs 220 lines), not dynamic executed instruction counts."
  ],
  [
    "porffor-tuning-51050091989",
    "Porffor",
    "Porffor · flags",
    "Porffor alpha 28 — Clang 18 tuning",
    ["rescript-ts-baseline", "rescript-ts-erased-baseline"],
    "Nine native pipelines, all checksums passed. Same host, Clang 18 + lld. Default vs LTO, native CPU and both, plus same-source --no-opt-types. The ratio chart uses the matched physical-erasure baseline. Native CPU output is host-specific; compile time mixes cold and cached units."
  ],
  [
    "static-hermes-51039915836",
    "Static Hermes",
    "Static Hermes",
    "Static Hermes — native",
    null,
    "All four native pipelines passed. TypeScript is stripped by Hermes's transform. Ready sentinel is distinct from full process duration; Date.now has coarse resolution and per-process seeds vary. ELF size excludes libhermesvm and libshermes_console."
  ]
];
const runs = await Promise.all(defs.map(async ([folder,engine,short,title,erasure,note]) => {
 const d = JSON.parse(await readFile(new URL("../results/"+folder+"/raw/summary.json",import.meta.url),"utf8"));
 return {engine,short,title,erasure,note,date:d.date,hardware:d.hardware,settings:d.settings,version:d.bun||d.version||"Source "+d.upstream.slice(0,12),url:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/"+folder+"/raw/summary.json",pipelines:Object.fromEntries(Object.entries(d.pipelines).map(([id,p])=>[id,{executableBytes:p.executableBytes??null,summary:p.summary,correct:p.correctness?.same??null}]))};
}));
// Isolated kernels are different executables, not a full app-size/startup comparison.
const hermesFolder="hermes-patched-51051874794";
const partial=JSON.parse(await readFile(new URL("../results/"+hermesFolder+"/isolated/summary.json",import.meta.url),"utf8"));
const modes={"rescript-ts-patched-typed":"typed","rescript-ts-erased-isolated":"erased","rescript-ts-erased-static-builtins":"erased-static-builtins"};
const partialPipelines=Object.fromEntries(Object.entries(modes).map(([id,mode])=>[id,{
 executableBytes:null,
 summary:{throughput:Object.fromEntries(Object.entries(partial.kernels).filter(([,k])=>k[mode].summary.valid===partial.settings.runs).map(([key,k])=>[key,k[mode].summary.throughput]))},
 unavailable:Object.fromEntries(Object.entries(partial.kernels).filter(([,k])=>k[mode].summary.valid!==partial.settings.runs).map(([key,k])=>[key,k[mode].status!==0?"compile failed":"correctness failed"]))
}]));
runs.push({engine:"Static Hermes",short:"Hermes · typed probe",title:"Static Hermes — patched typed frontend (isolated kernels)",erasure:null,date:null,
 hardware:partial.hardware,settings:partial.settings,version:"Source "+partial.upstream.slice(0,12)+" + local prelude fix",
 url:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/tree/main/results/"+hermesFolder,
 note:"Isolated executables at n=200,000. Stock typed mode failed even the smoke; the local TypedLib parser patch passes it, but only numeric compiles in typed mode. All erased controls passed. Missing typed bars mean compile failures, not zero throughput. Typed numeric differs in automatic lexical wrapping; do not infer annotation-only speedup. See report for exact diagnostics.",
 pipelines:partialPipelines});
const scopeFolder="hermes-scope-51055399897";
const scope=JSON.parse(await readFile(new URL("../results/"+scopeFolder+"/raw/results.json",import.meta.url),"utf8"));
runs.push({engine:"Static Hermes",short:"Hermes · scope",title:"Static Hermes — patched scope-matched numeric",workloads:["numeric"],erasure:null,date:null,
 hardware:scope.hardware,settings:scope.settings,version:"Source "+scope.upstream.slice(0,12)+" + local prelude fix",
 url:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/tree/main/results/"+scopeFolder,
 note:"Numeric only, n=1,000,000. Matched explicit strict IIFE and static builtins on both. Default throughput parity (71.43M ops/s), no-inline difference ~0.8%. Typed script option lacks TypedLib and fails. Direct calls and comparison code differ even where measured throughput does not.",
 pipelines:Object.fromEntries(Object.entries(scope.kernels.numeric).map(([mode,p])=>["scope-"+mode,{executableBytes:p.bytes??null,
 summary:{throughput:{numeric:p.summary.throughput},processWallMs:p.summary.wallMs,maxRSSKiB:p.summary.rssKiB},
 unavailable:{numeric:p.compile.status!==0?"compile failed":p.summary.valid!==scope.settings.runs?"correctness failed":"not available"}}]))});
const baseRuns=[
 ["handwritten-bun-51057627084/raw/summary.json","Bun","Bun · handwritten","Bun 1.5.0 — handwritten controls",null,
  "12 successful pipelines. Same-extension erased handwritten TS fails TS18048 in AOT; its exact stripped bytes with JS extension and internal erase both pass. Independent JS changes representation/implementation. Compare this host only.",["handwritten-ts-erased-aot"]],
 ["handwritten-porffor-51056474261/raw/summary.json","Porffor","Porffor · handwritten","Porffor alpha 28 — handwritten controls",null,
  "All six native pipelines passed. Independent handwritten JS is a realistic alternative, not same-body; handwritten typed vs erased TS uses identical extension.",[]],
 ["handwritten-hermes-51056474261/raw/summary.json","Static Hermes","Hermes · handwritten","Static Hermes — stock handwritten controls",null,
  "All five untyped native pipelines passed. Stock TS transform strips types. Startup/ready sentinel differ, Date.now coarse resolution, shared VM footprint excluded.",[]],
 ["perry-51057762743/summary.json","Perry","Perry","Perry 0.5.1665 — LLVM native",["rescript-ts","rescript-ts-erased"],
  "All six pipelines passed, compiler reports 2 native modules and 0 JavaScript routed modules for each. Typed records, AST and options improve; variants and states regress. Same host only.",[]]
];
const workloadKeys=["numeric","records","variants","ast","tail","closures","states","options","collections","ui"];
for(const [path,engine,short,title,erasure,note,missing] of baseRuns){
 const d=JSON.parse(await readFile(new URL("../results/"+path,import.meta.url),"utf8"));
 const pipelines=Object.fromEntries(Object.entries(d.pipelines).map(([id,q])=>[id,{executableBytes:q.executableBytes??null,summary:q.summary,correct:q.correctness?.same??null}]));
 for(const id of missing)pipelines[id]={executableBytes:null,summary:{throughput:{}},correct:false,unavailable:Object.fromEntries(workloadKeys.map(k=>[k,"checker rejected"]))};
 runs.push({engine,short,title,erasure,note,date:d.date,hardware:d.hardware,settings:d.settings,version:d.bun||d.version||"Source "+d.upstream.slice(0,12),url:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/"+path,pipelines});
}
const scriptBase="benchmarks/scriptc/results/";
const script=JSON.parse(await readFile(new URL("../"+scriptBase+"receipt.json",import.meta.url),"utf8"));
const scriptPipelines=Object.fromEntries(Object.entries(script.pipelines).map(([id,q])=>[id,q.summary?{executableBytes:q.executableBytes??null,summary:q.summary,correct:q.correctness?.same??null}:{executableBytes:null,summary:{throughput:{}},correct:false,unavailable:Object.fromEntries(workloadKeys.map(k=>[k,"checker rejected"]))}]));
const scriptURL="https://github.com/fhammerschmidt/rescript-bun-aot-lab/tree/main/benchmarks/scriptc";
runs.push({engine:"scriptc",short:"scriptc",title:"scriptc 0.6.0 — full suite",erasure:null,date:script.date,hardware:script.hardware,settings:script.settings,version:script.version,note:"Three native pipelines passed all checks. Full generated typed TS, physically erased generated TS and handwritten erased TS failed strict checking. Native dynamic values are not interpreter or Node islands.",url:scriptURL,pipelines:scriptPipelines});
const scriptNumericIds=["rescript-ts","rescript-ts-erased","rescript-js","handwritten-ts","handwritten-ts-erased","handwritten-js"];
const scriptNumeric={};
for(const id of scriptNumericIds){
 const n=JSON.parse(await readFile(new URL("../"+scriptBase+"numeric-"+id+".json",import.meta.url),"utf8"));
 scriptNumeric[id]={executableBytes:null,correct:n.correct,summary:{throughput:{numeric:n.timing.throughputUnitsPerSec},maxRSSKiB:n.timing.maxRSSKiB}};
}
runs.push({engine:"scriptc",short:"scriptc · numeric",title:"scriptc 0.6.0 — exact isolated numeric kernel",workloads:["numeric"],erasure:null,date:null,hardware:script.hardware,settings:script.settings,version:script.version,note:"All six isolated numeric implementations compiled natively and passed. Same exact emitted .mts body, annotations only removed, common checker settings; typed ~2.99× faster (3.35× preceding repeat). Not full-suite throughput.",url:scriptURL,pipelines:scriptNumeric});
const fixedFolder="scriptc-emitter-353a83";
const fixed=JSON.parse(await readFile(new URL("../results/"+fixedFolder+"/summary.json",import.meta.url),"utf8"));
const fixedPipelines=Object.fromEntries(Object.entries(fixed.pipelines).map(([id,q])=>[id,q.summary?{executableBytes:q.executableBytes??null,summary:q.summary,correct:q.correctness?.same??null}:{executableBytes:null,summary:{throughput:{}},correct:false,unavailable:Object.fromEntries(workloadKeys.map(k=>[k,"checker rejected"]))}]));
runs.push({engine:"scriptc",short:"scriptc · fixed emitter",title:"scriptc 0.6.0 — strict-local emitter fix",erasure:null,date:fixed.date,hardware:fixed.hardware,settings:fixed.settings,version:fixed.version,note:"Actual ReScript #9607 CI binary. Strict generated TypeScript passes and compiles natively: all 10 workloads, 15 samples per valid pipeline. Typed emitted output is about 6× faster geometrically than ordinary emitted JS on this host, not an annotation-only control. Erased TS still fails strict checking.",url:"https://github.com/fhammerschmidt/rescript-bun-aot-lab/tree/main/results/"+fixedFolder,pipelines:fixedPipelines});
await writeFile(new URL("./data.js",import.meta.url),"// Generated from repository raw summaries; see generate-data.mjs.\nwindow.LAB_RUNS = "+JSON.stringify(runs)+";\n");

