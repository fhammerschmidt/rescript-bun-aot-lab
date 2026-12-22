# Replication: exact source-built compiler and imported One host types

[Workflow run 51038193736](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51038193736), head 11204b546d3425e46c423d51be683c9b27cb569e, Ubuntu 24.04 runner AMD EPYC 9V45, 4 logical CPUs, x64, Bun 1.5.0+9749a871a, exact compiler artifact SHA256 8cb6718d122a7f384f8daedc95d54b37a3428c9ea55f451e9c94d07053b7d298 (same as first run). All 7 pipelines passed 40 correctness cases apiece, all 105 measured-seed checksum series matched; errors=[] in raw benchmark. Generated JS/typed TS/erased TS were verified byte-identical to [first run](../exact-51034359004/generated). Raw data split per pipeline and summary.json retains median/p95, RSS, executable sizes, build timings and checksum results. Host path normalization only; benchmark values unchanged.

| Workload | Typed vs erased, run 1 | Typed vs erased, run 2 | Typed vs internal erasure, run 2 |
|---|---:|---:|---:|
| numeric | 1.004× | 0.997× | 1.082× |
| records | 0.947× | 1.024× | 1.025× |
| variants | 1.110× | 0.761× | 0.741× |
| AST | 1.054× | 0.987× | 0.996× |
| tail | 1.000× | 0.996× | 0.994× |
| closures | 0.987× | 1.009× | 1.045× |
| states | 1.021× | 1.019× | 1.216× |
| options | 0.930× | 1.006× | 1.073× |
| collections | 1.001× | 1.001× | 1.023× |
| UI | 0.962× | 1.052× | 0.980× |

This is a replication on a different CPU host, not a paired same-host significance test. Variant results reverse direction; most physical-erasure comparisons stay near parity. States consistently show benefit against internal erasure, but only ~2% against physical erasure. No broad repeatable speedup established. Typed TS AOT median startup 5.11 ms (p95 15.44) vs JS AOT 5.18 (p95 6.17), median peak RSS 38,560 vs 38,580 KiB. Untyped AOT versus JIT remains a distinct finding.

## One

First exact run failed the strict TS binding check because opaque types didn't represent actual imported interfaces. The second exact compiler emits actual type-only imports using `@genType.import(("react", "ReactElement"))`, `@genType.import(("one/values", "Value"))`, and `@genType.import(("one/values", "MotionSource"))`. See [actual generated implementation](one/OneTypedProbe.ts), [One log](toolchain/one.log), and [pinned package lock](one/package-lock.json). One check 0 errors, 0 warnings; production web build succeeded. Conventional ReScript JS and separate typed/erased graph execution controls passed again. This proves narrow typed interop and web compilation, not a supported native release build or typed native worker dispatch.

## Standalone sample

This CI run's overall red status was solely the sample setup regression: external operator declaration used an invalid unescaped identifier. The source-built bsc artifact 17536789953 was downloaded and checksum verified; the standalone sample was fixed to call ordinary named integer/float primitive externals and both implementations compiled and executed under pinned Bun. Actual outputs and verification receipt are in toolchain/sample-fixed-*. The fix is committed for future CI. No further source build needed to verify that repair.

Native app recommendation: use imported host types to avoid opaque FFI mismatches; then validate a supported One native target's actual AOT graph, runtime interaction and worker extraction. Do not equate web build with native success.
