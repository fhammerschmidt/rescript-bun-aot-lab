# Porffor alpha 28 — real native AOT

[GitHub Actions run 51039915836](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51039915836) native Porffor job passed. Exact release alpha 28 (728a70c 2026-12-16) on Linux x64, host compiler GCC 13.3.0, Node 24.24.0, 4 logical AMD EPYC 9V45 CPUs. Artifact ZIP SHA256 2d448d480755f3ff3e6a47a2681070015082d83e281c78c09ca461e583af5007. Toolchain hash and exact per-source/checksum receipts in raw/summary.json.

All four pipelines genuinely compiled to ELF, executed, and passed all 40 correctness cases apiece; 60 measured checksum series matched, errors=[]; n=20000, 3 warm-ups, 8 repetitions, 15 fresh processes per pipeline and five compile trials. Typed input was the exact emitted ReScript .mts with annotations, no transpilation or erasure before Porffor. The physical annotation-erased comparison retained the same extension and implementation body. Porffor consumes TS hints but is not a full TypeScript type checker. The untyped normal JS and physically erased inputs have different emit structures but same semantics.

| Pipeline | Native ELF bytes | Startup median/p95 ms | Peak RSS median/p95 KiB | Compile median/p95 ms |
|---|---:|---:|---:|---:|
| handwritten-ts | 1071208 | 2.56 / 3.18 | 17788 / 17892 | 626.03 / 7203.79 |
| rescript-js | 1091936 | 2.53 / 2.77 | 18872 / 19068 | 598.00 / 7224.84 |
| rescript-ts | 1091808 | 2.57 / 2.84 | 19188 / 19420 | 608.64 / 7264.62 |
| rescript-ts-erased | 1091936 | 2.57 / 2.75 | 18924 / 19044 | 603.32 / 7415.00 |

| Workload | Typed throughput (M units/s) | Typed / same-body erased | Typed / normal JS |
|---|---:|---:|---:|
| numeric | 111.55 | 1.155× | 1.176× |
| records | 18.83 | 1.327× | 1.113× |
| variants | 40.25 | 1.312× | 1.301× |
| ast | 3.35 | 1.172× | 1.142× |
| tail | 119.82 | 1.223× | 1.225× |
| closures | 22.68 | 1.097× | 1.093× |
| states | 25.09 | 1.160× | 1.150× |
| options | 52.98 | 1.181× | 1.167× |
| collections | 10.22 | 1.027× | 1.018× |
| ui | 14.68 | 1.273× | 1.225× |


This runner showed **1.027–1.327×** median throughput for typed over same-body erased, all ten medians above 1.0, most notably records and variants (~33% and ~31%), UI-like reconciliation (~27%), and tail recursion (~22%). This is stronger preliminary evidence of a type-informed benefit in Porffor than our Bun runs, not a universal or statistically confirmed performance guarantee. Exact input hashes match the first and second ReScript CI generated artifacts. Further matched-host replication is needed before ranking engines. Native ELF sizes here include the executable; runtime/shared-library packaging may differ across engines. Peak RSS is measured externally via GNU time. Warm/cold compile costs differ: median of five includes later cached builds and p95 includes first expensive compile. Raw data and compile stdout retained. C artifact sizes/hashes indicate distinct output; actual C and assembly evidence from separate local toolchain is recorded in benchmarks/porffor, not inferred from time alone.

## Annotation-dependent native code evidence

[Separate local exact-artifact run](../../benchmarks/porffor/local-codegen.md) used the same pinned Porffor release, host GCC 14.2.0 and same-extension .mts sources. All 160 correctness cases passed. Actual C output for the numeric kernel compares/adds raw numbers in the typed case, while erased adds generic porf_cmp and fallback, BigInt branch, and ToNumeric conversion. Actual native symbol-scoped disassembly contains **99 static instruction lines typed versus 220 erased** (cold paths included; not executed instruction count). Generic compare and ToNumeric calls appear in erased only. Both preserve integer conversion, use boxed jsval arguments, and do not imply fully unchecked/unboxed execution. This is a material independent confirmation of type-driven code generation. Local timing failed because GNU time was unavailable, so the formal timings above are strictly the separate CI job.
