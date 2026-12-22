# ReScript × Bun AOT lab

Experimental investigation of [ReScript #9211](https://github.com/rescript-lang/rescript/pull/9211), [Bun AOT](https://bun.com/docs/compiler/aot), and [One](https://onestack.dev/docs/introduction). This is an experiment, not a release commitment.

## Status (December 22, 2026)

- **Bun:** genuine AOT was tested with version 1.5.0, runtime revision `1.5.0+9749a871a`. Type annotations can alter guards, call graphs and layout analysis; they are not automatically an advantage. Untyped locally constructed records also produced fixed-offset loads and specialized arithmetic.
- **ReScript:** pinned the exact experimental PR head `d5158ff0ac33987b4d141c6ce06372b7b5807de8`. Source-built OCaml 5.5.2 successfully. A cloud reset interrupted dependency installation before the experimental compiler was built; the fresh emitted TypeScript and the five-way performance comparison are still pending. Checked-in PR snapshots are a separate preliminary control, not a local build receipt.
- **One:** the pinned One 3.19.1 release built a real ReScript JS web app with typed state, spring and gesture. Browser interaction and the separate installed AOT graph/embedded compiler controls were verified. No native release build has succeeded. The Linux native path is not a suitable typed-AOT control.

The scratch reset interrupted the exact source build. The recovered controls were rerun and raw pilot/AOT analysis outputs are now committed. One's earlier real web/browser observations are recorded with their recovery caveat. The [durable CI experiment](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/workflows/experiment.yml) is building the exact compiler. Its first attempt failed on a missing opam sandbox dependency, now added.

## Research plan

Compare handwritten TS AOT and JIT, ReScript JS AOT and JIT, and actual ReScript TS AOT. Include a same-extension annotation-only erased control and Bun's version-specific erase-types option where supported. Test deterministic runtime-input checksums before timing. Compare function-specific compiler reports and x64 disassembly, not superficial executable sizes or type declarations.

See [experimental design](notes/experimental-design.md), [Bun documentation on type-informed optimization](https://bun.com/docs/compiler/types), and [AOT compiler internals](https://bun.com/bun-aot-how).

## Reproduce the experiment

Use Linux x86-64, Node 24.24.0, GNU make, curl, a C toolchain, and the pinned setup scripts. Keep the compiler build in a disposable directory.

```sh
bash toolchain/install-opam-linux-x64.sh
export PATH="$PWD/.toolchain/bin:$PATH"
bash toolchain/setup-compiler.sh
bash aot-analysis/install-bun.sh "$PWD/.toolchain/bun"
export BUN="$PWD/.toolchain/bun/package/bin/bun"
export BSC="$PWD/.toolchain/rescript/_build/default/compiler/bsc/rescript_compiler_main.exe"
bash toolchain/compile-sample.sh
"$BUN" toolchain/sample/verify.mjs
node benchmarks/generate.mjs
node benchmarks/run.mjs
```

[Compiler setup and findings](toolchain/observations.md) · [Benchmark methodology](benchmarks/README.md) · [Bun codegen analysis](aot-analysis/FINDINGS.md) · [One feasibility](one/README.md)

## Preliminary results (published alpha.7 control)

[Raw pilot data and generated JS](benchmarks/pilot-alpha7/README.md): all four available pipelines agreed on 40 correctness cases apiece and all 60 measured checksum series matched. On the recorded AMD EPYC/Linux x64 cloud host, ReScript JS with AOT had median startup **5.74 ms** vs **9.74 ms** with JIT, and peak RSS **30,064 KiB** vs **46,800 KiB**. Ten workloads ranged from **1.31× to 4.04×** JIT throughput. These are exploratory host-specific measurements using the published compiler, NOT a measurement of ReScript's experimental typed backend. The user-code output from the actual PR compiler is the next comparison.

## Code-generation finding

[AOT controls and disassembly](aot-analysis/FINDINGS.md) provide a more discriminating result than performance alone. Typed and same-extension erased local record arrays both emit fixed-offset loads. An exact checked-in ReScript TypeScript snapshot of recursive Expr.size exhibits a simpler machine-level layout test with the annotations preserved; both emitted fixed-offset TAG accesses and matched runtime output. Another mixed JSON/local-object case gains extra potential guards and dynamic accesses with types. Bun's explicit int32 specialization was tested separately: retaining signed wrapping coercion is essential. The existing ReScript emitter maps int and float to ordinary TypeScript number.

**Recommendation so far:** prioritize semantic compatibility and code-generation inspection, not blanket claims that TS emission makes AOT faster. One's real graph compiler can preserve TypeScript, but native target packaging and worker extraction have separate requirements. Aim initial integration at typed data kernels and an explicit One adapter, then validate supported native targets (iOS/macOS or Android). No Linux native AOT assumption.
