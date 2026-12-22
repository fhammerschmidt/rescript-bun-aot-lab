# Static Hermes native AOT

[GitHub Actions run 51039915836](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51039915836) native Static Hermes job passed. Source compiled the exact official static_h revision d741d1a662e05318f610a23829ffffa97a700b6f, LLVM/LLVH 8.0.0svn, Static Hermes JS Compiler v0.0, Ubuntu clang 18.1.3, CMake 3.31.6, Ninja 1.13.2, Linux x64 and AMD EPYC 7763 4 logical CPU runner. Artifact ZIP SHA256 fac01ff56f89d1bb354940d48dfb13343a96e47a9ed800845619690c8a93db34. Actual native smoke printed 42. Each of four untyped-native pipelines passed all 40 checks, then all 60 measured checksum series matched Node reference using recorded runtime-clock seed. Errors=[]. No substitute interpreter execution.

| Pipeline | ELF bytes | Ready median/p95 ms | Peak RSS median/p95 KiB | AOT compile median/p95 ms |
|---|---:|---:|---:|---:|
| rescript-js-aot | 70280 | 6.94 / 7.27 | 36644 / 36732 | 651.17 / 681.89 |
| handwritten-ts-erased-js-aot | 74456 | 7.02 / 9.44 | 36648 / 36744 | 686.53 / 709.23 |
| rescript-ts-erased-js-aot | 70280 | 6.98 / 7.37 | 36644 / 36740 | 652.09 / 655.05 |
| rescript-ts-hermes-transform-aot | 70280 | 7.05 / 9.68 | 36652 / 36740 | 653.35 / 665.68 |


These are executable sizes **excluding** dynamically linked libshermes_console.so and libhermesvm.so; ldd receipts are committed. Unlike standalone executable size for other engines, this is not full deployable footprint. Readiness is time to stdout sentinel (buffering and spawn overhead), not Bun/Porffor process startup+exit. Runtime Date.now has millisecond resolution; several numeric kernels complete in only a few ms, so rates are strongly quantized. Runtime seed differs across fresh processes and validation recomputes each observed seed. Fifteen runs per pipeline, 3 warmups, 8 reps, n=20,000; five compilation trials. Median and p95 rates, process wall time and RSS in raw/summary.json and each pipeline's raw JSON. Do not rank unlike host/measurement arrangements from these receipts.

## Type annotations do not benefit this particular frontend

This experiment uses the TypeScript stripping frontend, not Static Hermes's Flow-based sound typed AOT mode. Directly submitting actual ReScript-generated .mts after standalone adaptation with `-transform-ts` does **not** make this a type-aware pipeline.

The full C code emitted by `shermes -emit-c` for all three ReScript sources (normal JS, physical erasure, original typed TS transformed by Hermes) is byte-identical after removing only source-location comment lines. All three SHA256 hashes are 0c45dbb2f13a44ea1b72fc1f95a554eff50c59b2f23586d67fb50286898c0a78 (96,285 bytes); see [normalization proof](codegen/normalized-c-sha256.json), exact numeric/evaluate/records function excerpts and native symbols. Full unnormalized C in CI artifact. Handwritten TS stripped output has a different hash, as expected for a different source implementation. The three ReScript executables were each 70,280 bytes excluding shared runtime. Their observed median rates were identical for nine of ten workloads; collections differ slightly due timing/seed variation. This is a credible negative control for compiler-visible TS annotation benefit, not a claim that Flow-based Static Hermes optimization has no value.

The [cross-engine protocol](../../notes/cross-engine-protocol.md) remains in effect. Porffor and Bun accepted emitted TS in a type-informed AOT path; this Static Hermes path explicitly strips types. A sound Flow lowering adapter would be a different compiler experiment and must preserve semantics and perform correctness tests before claiming speedup.
