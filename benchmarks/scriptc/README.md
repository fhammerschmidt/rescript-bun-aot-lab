# Vercel scriptc native AOT companion

Pinned official [scriptc 0.6.0](https://github.com/vercel-labs/scriptc/releases/tag/v0.6.0), source commit [1d5dca96bc375774e3ef75cbaf3e417380bcdfc3](https://github.com/vercel-labs/scriptc/tree/1d5dca96bc375774e3ef75cbaf3e417380bcdfc3), Linux x64 GNU archive digest cc136a803a89bbec52a2816666a0bf0cdbe25cda1676ca89c7161b61fbc9458d from [official release](https://github.com/vercel-labs/scriptc/releases/expanded_assets/v0.6.0). The binary includes a native compiler and LLVM helper; host clang is a linker driver. On same-host Linux x64 without clang, the provided GCC linker adapter strips only the checked same-host clang -target pair; the object and precompiled runtime still come from scriptc.

This driver compiles the exact six input files with the original benchmark driver (only the kernel import path changes), default scriptc release/-O2 backend. Node islands are forbidden by coverage gate; native dynamic values (reported by coverage) are not Node/QuickJS interpretation. No fallback is requested. Native ELF and four input × ten workload checks must pass. Warm-ups3, repetitions8, 15 fresh processes, median/p95 throughput, startup/peak RSS, executable bytes and repeated compile time. No unofficial source rewrites. Preserve strict TS diagnostics rather than pretending a physically erased .ts or incomplete emitted annotations automatically pass TypeScript checking.

From repository root, after exact PR compiler generated all artifacts:

    export SCRIPTC="$(bash benchmarks/scriptc/install.sh /tmp/scriptc-0.6.0)"
    export SCRIPTC_OUT=/tmp/scriptc-results
    node benchmarks/prepare-handwritten.mjs
    node benchmarks/scriptc/run.mjs

If clang is unavailable on Linux x86-64 GNU, `export SCRIPTC_LINKER="$PWD/benchmarks/scriptc/gcc-linker.sh"`. LLVM codegen still performed by scriptc, no C application compiler. Override RES_JS, RES_TS and RES_ERASED for pinned generated artifacts. `--print=diagnostics --fail-on=node-islands` coverage gate, native ELF, checksum match. See results.json and per-lane coverage/build artifacts and LLVM IR for compiled lanes. Compile/runtime results are distinct from source-level feasibility; failures excluded.

## Actual results (2026-12-22, Linux x64)

Official 0.6.0 archive, AMD EPYC 9V74, kernel 6.18.64, GCC 14.2 linker adapter, Node 24.24 reference. Native ELF binaries dynamically linked only to system libraries (ReScript JS `ldd`: libm, libc and loader); no Node islands. All 45 full-suite timed runs verified against the shared oracle. The full strict-checker suite succeeded for three input forms:

| Full suite | median startup (ms) | median peak RSS (KiB) | executable bytes | median compile (ms; 5 trials) |
|---|---:|---:|---:|---:|
| handwritten TS | 2.060 | 6688 | 840672 | 681.6 |
| ReScript JS | 2.043 | 15820 | 945288 | 688.4 |
| independent handwritten JS | 2.332 | 16272 | 942240 | 707.2 |

The remaining three lanes (emitted typed TS, physically erased emitted TS, and physically erased handwritten TS) failed the TypeScript checker and have **no full-suite timings**. Implicit-any diagnostic SC0001 occurs even in typed output. Disabling only noImplicitAny exposes additional never[] errors. Turning strict off rejects the tsconfig with SC0002 (strictNullChecks is mandatory; see pinned [frontend program.ts](https://github.com/vercel-labs/scriptc/blob/1d5dca96bc375774e3ef75cbaf3e417380bcdfc3/packages/compiler/src/frontend/program.ts#L538-L548)). This is an emitter typing compatibility issue, not native backend failure at runtime. The JS lanes use native dynamic values, which coverage distinguishes from Node islands.

Results are split into receipt.json, per-lane sample arrays and per-lane coverage files in results/. Receipt retains historical optional LLVM export errors (the CLI rejects --optimization with --emit=llvm; however native builds emit entry.ll automatically, and their hashes/sizes are recorded). Harness now directly reads that IR. The benchmark process timings and correctness checks were unaffected. GC cycle metrics are not exposed by this protocol; RSS is an observed process peak, not GC behavior.

## Matched isolated numeric kernel (separate experiment)

To test annotations without rewriting the full workload, run `node benchmarks/scriptc/numeric.mjs` with the same SCRIPTC and SCRIPTC_LINKER variables. Exact numeric and mix definitions are sliced byte-for-byte from all six inputs; only the JS export is added, so no type-driven implementation rewriting. All six share strict:true/noImplicitAny:false. They compile to native ELF and pass four numeric reference checks, plus fifteen checked timed fresh processes each (n=20,000, warmups=3, repetitions=8). This separate run must not be mixed into the full-suite dashboard.

| isolated numeric | median units/s (M) | p95 units/s (M) |
|---|---:|---:|
| ReScript typed .mts | 159.12 | 182.64 |
| ReScript erased .mts | 53.22 | 60.10 |
| ReScript JS | 59.10 | 66.52 |
| handwritten typed .ts | 138.00 | 153.23 |
| handwritten erased .ts | 38.73 | 44.20 |
| independent handwritten JS | 51.52 | 58.28 |

The same emitted ReScript numerical body with only annotations removed is about **2.99× slower** than typed in this run. A preceding repeat measured 3.35×. This is specific to this workload/hardware and not a prediction for every program. In the actual scriptc-generated LLVM IR, the typed numeric body takes two double arguments and uses counted fast-loop and speculative integer induction, while erased uses tagged pointer arguments, retain/release and guarded number extraction with generic scr_js_compare fallback. Typed numeric has 0 static call sites to scr_js_/sc_rc_; same-body erased has 17 (these are IR call sites, not executed machine instructions). Some wrapping/bitwise coercion remains in typed output, preserving JS semantics. IR signatures, excerpts, counts, source hashes and raw timings are saved per lane in results/numeric-*.json. Type annotations therefore causally change native lowering and throughput in this case, albeit full typed ReScript emitter adoption is presently blocked by strict-checker diagnostics. Prioritize emitting strict valid implementations (typed local arrays/callbacks), then repeat all 10 workloads. The CLI exposes additional speed, target-CPU and PGO options; baseline here remains release/-O2, not optimized max.
