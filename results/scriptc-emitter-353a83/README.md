# Full scriptc benchmark after strict-local emitter fix

Actual compiler from [ReScript #9607](https://github.com/rescript-lang/rescript/pull/9607), head `353a83ab7382db0960ce4fcd599963c8c7749085`, [CI run 51061424251](https://github.com/rescript-lang/rescript/actions/runs/51061424251), artifact 17547269023, SHA-256 recorded in [summary.json](summary.json). The generated TypeScript now passes both strict TypeScript 6.0.3 and 7.1.2. The emitted arrays and local closure are annotated; JS only differs from prior emitter in tail-loop assignment order because the compiler branch also merged current master. Both generated programs pass 40 correctness cases on actual scriptc 0.6.0 native binaries.

Same-host run (AMD EPYC 9V74, Linux x64; GNU linker adapter) with all four verified pipelines, 15 fresh processes each, all 60 timed samples agree with the oracle. The two physically erased TS pipelines still fail strict checking and have no timings.

| Workload | ReScript TS median M units/s | vs ReScript JS | vs handwritten TS |
|---|---:|---:|---:|
| numeric | 168.42 | 2.25× | 2.09× |
| records | 95.81 | 13.49× | 2.60× |
| variants | 30.76 | 3.83× | 1.85× |
| ast | 4.79 | 8.23× | 1.97× |
| tail | 127.51 | 3.88× | 1.17× |
| closures | 77.47 | 5.67× | 4.02× |
| states | 32.51 | 16.90× | 1.76× |
| options | 14.37 | 2.18× | 1.25× |
| collections | 34.04 | 5.49× | 0.78× |
| ui | 62.61 | 14.11× | 2.37× |

ReScript typed has about 6.00× geometric-mean throughput compared with ordinary ReScript JS on this host. It beats independently handwritten TS in 9/10 workloads but not collections. Median peak RSS 6,932 KiB vs 15,812 KiB, native executable 887,264 vs 945,288 bytes, startup 2.48 vs 2.45 ms, compile 697 vs 710 ms. These are implementation comparisons, not annotation-only causal evidence. In particular, handwritten TS uses a module-level arrow function for mix, whereas ReScript emits named function declarations and explicit integer coercions; observed IR differs in direct vs guarded closure calls. Do not rank hosts or infer general compiler speedup from this synthetic suite.

## Actual LLVM observations

Both emitted and handwritten records use typed struct field addressing. In ReScript records, LLVM contains direct `call i32 @sc_f__x25_m4244326664_mix_nativeNumber.i32(double ..., double ...)` in both branches. Handwritten records instead load `@sc_g_m25040355_mix`, construct union boxes (`scr_union_new_f64`), and have guarded paths calling the closure body or an indirect function pointer. ReScript closures use `call i32 @sc_bf__x25_m4244326664_checksum.i32` after the same array-map helper; handwritten closures use the double-returning checksum, with an exception check. These differences are present in actual generated LLVM, not a proof of which dominates throughput. The same-run declaration/coercion ablation below tests this directly.

Generated implementations, emission receipt, coverage/correctness receipts and every individual timing sample are alongside this report. Reproduce using the pinned scriptc companion harness and exact CI compiler binary.

## Controlled handwritten TS ablation

Only the `mix` definition changes in a 2×2 comparison: original arrow vs named function declaration, original arithmetic vs explicit integer coercions. All four native binaries pass the same four input pairs and all 60 measured series agree with Node. The same-host original arrow is the denominator below. The coercions are equivalent for the bounded benchmark inputs; these are not claimed equivalent for arbitrary JS numbers.

| Workload | declaration only | integer coercions only | both |
|---|---:|---:|---:|
| numeric | 1.73× | 1.10× | 1.86× |
| records | 2.94× | 1.05× | 2.82× |
| variants | 1.66× | 1.03× | 1.73× |
| ast | 2.44× | 0.94× | 2.38× |
| tail | 1.38× | 1.08× | 1.65× |
| closures | 3.59× | 0.93× | 5.03× |
| states | 1.65× | 1.06× | 1.83× |
| options | 1.45× | 0.97× | 1.32× |
| collections | 2.27× | 0.90× | 2.54× |
| ui | 2.42× | 1.04× | 2.34× |

The declaration-only effect explains much of the apparent ReScript advantage: records 2.94×, closures 3.59×, numeric 1.73×. The native compiler has more effective direct-call lowering for named function declarations than module-level arrow closures here. In the actual declaration-only LLVM, calls to `@sc_f__x25_m25040355_mix_nativeNumber.i32(double ..., double ...)` replace the original global closure load and guarded dispatch. The original source has the same TS annotations in both cases. This is a source-shape advantage and not an inherent type-system advantage. The remaining cross-implementation differences (loop structure, variant matches, etc.) are not fully isolated.

Reproduce with `SCRIPTC=/path/to/scriptc SCRIPTC_OUT=/tmp/mix-ablations node benchmarks/scriptc/mix-ablation.mjs` (same GCC linker adapter when needed). Four exact source variants, receipt and all timing samples are saved in this folder.
