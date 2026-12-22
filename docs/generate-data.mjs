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
await writeFile(new URL("./data.js",import.meta.url),"// Generated from repository raw summaries; see generate-data.mjs.\nwindow.LAB_RUNS = "+JSON.stringify(runs,null,2)+";\n");

