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
    "Native AOT executables compiled through Porffor. One run only. Same-body numeric machine-code comparison shows different emitted static instructions (99 vs 220 lines), not dynamic executed instruction counts."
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
await writeFile(new URL("./data.js",import.meta.url),"// Generated from repository raw summaries; see generate-data.mjs.\nwindow.LAB_RUNS = "+JSON.stringify(runs,null,2)+";\n");
