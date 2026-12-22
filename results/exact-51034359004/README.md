# Exact source-built compiler results

[GitHub Actions run 51034359004](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51034359004) built ReScript PR #9211 at d5158ff0ac33987b4d141c6ce06372b7b5807de8 from source. Compiler reported 13.0.0-alpha.8, Bun 1.5.0+9749a871a, Node 24.24.0, Ubuntu 24.04.5, 4 logical AMD EPYC 7763 x64 CPUs. ZIP digest 49f1a78cf295cdbd7bce92eb9e4e1cb0f116b43aca71b821a0d10c3069de9891. See toolchain/ for package pins, source build receipt, binary digest and host. Paths in public logs have been normalized; raw timing and checksum values are unchanged. Raw results are split by pipeline, with summary and correctness cases in raw/summary.json.

All seven pipelines passed 40 correctness cases apiece and all 105 measured checksum series matched. Fifteen independent process runs per pipeline, 4 correctness input pairs, n=20,000, 3 warmups and 8 timed repetitions per workload, seeds varied, start/exit process costs included in startup. Five AOT build timings. No GC event/pause count was exposed; memory high-water mark and process memory snapshots are in raw results. Throughput is workload units per second, not individual JS operations. Runner contention and JIT variance are not ruled out; median ratios alone are not statistically significant. p95 throughput is the *upper* percentile of rates, not p95 latency. Exact p95 rates for all seven/ten are in raw/summary.json.

## Performance

| Pipeline | Startup median/p95 ms | Peak RSS median/p95 KiB | AOT build median/p95 ms | Executable bytes |
|---|---:|---:|---:|---:|
| handwritten-ts-aot | 5.06 / 6.19 | 38592 / 40280 | 256.59 / 300.88 | 71200528 |
| rescript-js-aot | 5.15 / 5.79 | 38684 / 42000 | 255.26 / 305.21 | 71085840 |
| rescript-ts-aot | 5.02 / 5.71 | 38568 / 40596 | 256.40 / 266.83 | 71102224 |
| rescript-js-jit | 6.59 / 7.54 | 50084 / 52556 | — | — |
| handwritten-ts-jit | 7.28 / 8.39 | 51396 / 54076 | — | — |
| rescript-ts-erased-aot | 5.25 / 6.51 | 38580 / 40828 | 254.44 / 279.59 | 71102224 |
| rescript-ts-internal-erased-aot | 5.55 / 6.68 | 38636 / 38832 | 257.67 / 270.86 | 71085840 |


| Workload | Typed TS AOT median M units/s | Typed / same-body erased | Typed / internal erased | Typed / normal JS AOT |
|---|---:|---:|---:|---:|
| numeric | 597.06 | 1.004× | 1.050× | 1.026× |
| records | 28.22 | 0.947× | 1.044× | 1.027× |
| variants | 110.99 | 1.110× | 1.138× | 1.076× |
| ast | 8.38 | 1.054× | 1.070× | 1.372× |
| tail | 595.61 | 1.000× | 1.000× | 1.000× |
| closures | 74.30 | 0.987× | 1.006× | 0.997× |
| states | 99.87 | 1.021× | 1.204× | 0.975× |
| options | 130.88 | 0.930× | 1.056× | 1.008× |
| collections | 23.54 | 1.001× | 1.004× | 0.994× |
| ui | 55.83 | 0.962× | 1.185× | 0.934× |


Same-body annotation removal keeps .mts and blanks type annotations while preserving the original implementation. Bun's erase-types option controls type facts without physically different source. These controls are essential: while typed vs ordinary generated JS gives AST +37%, typed vs same-body erased AST gives only +5%, and internal erasure gives +7%. Typed variants have +11% vs physical erasure, +14% vs internal erasure; options actually fell 7% vs physical erasure. Tail, numeric, collections and closures are essentially unchanged vs physical erasure. Some effects disagree between controls: states and UI benefit against internal erasure, but not against same-body erased (UI slightly slower); this is exploratory, not proof of blanket benefit.

## Code generation

Raw compiler reports show these counts (by-name / tested / free accesses; proven calls):
- normal JS AOT: 8 / 2 / 33; 29
- typed TS AOT: 7 / 4 / 31; 28
- physically erased TS AOT: 7 / 4 / 31; 26
- same-source internal erased: 5 / 4 / 48; 30

Do not equate aggregate report counts with dynamic instructions or throughput. Actual compiler outputs in generated/ contain executable typed functions and structural types, including record fields, recursive sum type, options, result and state. ReScript int and float still map to number and emitted JS uses signed wrapping where required. The JS/TS printers differ in syntax and control-flow structure; comparing them alone does not isolate type information.

The actual emitted evaluate function's x64 disassembly shows the initial layout test of typed TS as `cmpl $0xfffffffe,0xc(%rdi); jb ...` vs physically erased `mov 0xc(%rdi),%eax; add $0x3,%eax; cmp $0x2,%eax; jae ...`. Both then load TAG by fixed offset `mov 0x10(%rdi),%eax`. This is direct evidence of a shorter type-dependent layout test; the typed body still has slow paths and other differences. Numeric has ParameterGuard and SlowBody in both typed and erased TS, not a proof of absent checks. Scoped function excerpts and reports in codegen/; full assembly and raw ZIP remain in the CI artifact. Text IR was not emitted, but serialized IR size was recorded (JS 2,004,408 bytes; typed 2,007,360; erased 2,003,808).

## Independent sample and One qualification

CI's green job covers the seven benchmark pipelines, not every secondary step. The standalone sample failed prior to JS emission because -nopervasives omits the primitive operator bindings. The benchmark explicitly declares those primitives and demonstrably emits and executes both JS and TS. This is a sample setup bug; no compiler failure inference.

One 3.19.1 conventional ReScript JS web check/build and SSR assertions passed, as did typed/erased embedded graph controls. The exact compiler emitted OneTypedProbe.ts, One web build succeeded, but strict One check reported TS2339 (setSource absent on emitter's opaque value<number>) and TS2741 (opaque element incompatible with DetailedReactHTMLElement). This is a real typed interop boundary issue, not native success. The separate script returned exit 1 despite the CI step reporting success due continue-on-error. See toolchain/one.log. A supported native app build and launch, worker dispatch from emitted ReScript and end-to-end typed AOT native use remain unverified.

**Recommendation:** actual annotation-dependent code generation is established; meaningful broad acceleration versus inferred JS is not. Try a narrow compiler experiment focused on union/record shapes and explicit integer semantics, compare same-body erasure, and keep One integration separate. First solve accurate emitted host types and worker directives, then prove a supported native target's graph, diagnostics and real interaction.
