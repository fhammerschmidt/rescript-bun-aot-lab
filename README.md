# ReScript × Bun AOT lab

**[Open the interactive benchmark atlas](https://fhammerschmidt.github.io/rescript-bun-aot-lab/)** — live charts and links to the underlying data. [Site source](docs/) is published from `main` / `docs` using GitHub Pages.

Experimental investigation of [ReScript #9211](https://github.com/rescript-lang/rescript/pull/9211), [Bun AOT](https://bun.com/docs/compiler/aot), and [One](https://onestack.dev/docs/introduction). This is an experiment, not a release commitment.

## Status (December 22, 2026)

- **Bun:** genuine AOT was tested with version 1.5.0, runtime revision `1.5.0+9749a871a`. Type annotations can alter guards, call graphs and layout analysis; they are not automatically an advantage. Untyped locally constructed records also produced fixed-offset loads and specialized arithmetic.
- **ReScript:** pinned the exact experimental PR head `d5158ff0ac33987b4d141c6ce06372b7b5807de8`. The source build succeeded in GitHub CI, producing compiler 13.0.0-alpha.8. The actual generated JS, typed TS and annotation-erased TS passed the full benchmark, including seven execution variants.
- **One:** the pinned One 3.19.1 release built a real ReScript JS web app with typed state, spring and gesture. Browser interaction and the separate installed AOT graph/embedded compiler controls were verified. The first exact emitted TypeScript built for web but failed two strict host-binding type checks. A follow-up emitted actual host type imports and passed One strict check and production web build. No native release build has succeeded. The Linux native path is not a suitable typed-AOT control.

The scratch reset interrupted the exact source build. The recovered controls were rerun and raw pilot/AOT analysis outputs are now committed. One's earlier real web/browser observations are recorded with their recovery caveat. The [durable CI experiment](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51034359004) successfully built the exact compiler and produced verified results (the standalone sample and strict One type check had separate, recorded failures).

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

[Raw pilot data and generated JS](benchmarks/pilot-alpha7/README.md): all four available pipelines agreed on 40 correctness cases apiece and all 60 measured checksum series matched. On the recorded AMD EPYC/Linux x64 cloud host, ReScript JS with AOT had median startup **5.74 ms** vs **9.74 ms** with JIT, and peak RSS **30,064 KiB** vs **46,800 KiB**. Ten workloads ranged from **1.31× to 4.04×** JIT throughput. These are exploratory host-specific measurements using the published compiler, NOT a measurement of ReScript's experimental typed backend. The exact PR comparison below is a separate CI-runner experiment.

## Code-generation finding

[AOT controls and disassembly](aot-analysis/FINDINGS.md) provide a more discriminating result than performance alone. Typed and same-extension erased local record arrays both emit fixed-offset loads. An exact checked-in ReScript TypeScript snapshot of recursive Expr.size exhibits a simpler machine-level layout test with the annotations preserved; both emitted fixed-offset TAG accesses and matched runtime output. Another mixed JSON/local-object case gains extra potential guards and dynamic accesses with types. Bun's explicit int32 specialization was tested separately: retaining signed wrapping coercion is essential. The existing ReScript emitter maps int and float to ordinary TypeScript number.

**Recommendation so far:** prioritize semantic compatibility and code-generation inspection, not blanket claims that TS emission makes AOT faster. One's real graph compiler can preserve TypeScript, but native target packaging and worker extraction have separate requirements. Aim initial integration at typed data kernels and an explicit One adapter, then validate supported native targets (iOS/macOS or Android). No Linux native AOT assumption.

## Exact PR results (source-built, December 22)

[Full report, raw results, generated code and disassembly](results/exact-51034359004/README.md) from [CI run 51034359004](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51034359004). All seven pipelines agreed on 40 correctness cases each and all 105 measured checksum series. Typed TS AOT startup median 5.02 ms, peak RSS 38,568 KiB; normal JS AOT 5.15 ms and 38,684 KiB. Compared with the same typed implementation with annotations erased, median throughput ratios ranged **0.93–1.11×**. Against Bun's internal erasure, **1.00–1.20×**. Exact machine code shows a shorter recursive-variant layout test under typing, but both do fixed-offset property loads and retain guards. Type annotations change code generation; no general speedup is established. The initial standalone sample and strict One type check failed separately; both problems are now fixed and verified in the follow-up. See the reports for the limits.

## Additional JavaScript AOT engines

We added [Static Hermes](https://github.com/meta/hermes) and [Porffor](https://github.com/CanadaHonk/porffor) as independent AOT controls. See [cross-engine protocol](notes/cross-engine-protocol.md). Native compilation, execution correctness, available type modes and runtime support are evaluated separately; unsupported workloads are not treated as either zero performance or successful runs.

## Replication and One imported types

[Second run](results/exact-51038193736/README.md) repeated all seven benchmark pipelines and 105 checksum series on another CI runner; the emitted JS/TS artifacts were byte-identical. The typed variant workload went from +11% vs same-body erasure on the first runner to -24% on the second. This reinforces the need for same-host controlled repetitions before claiming an acceleration. The source-built compiler's actual One TS output now imports the real `ReactElement`, `Value<a>` and `MotionSource` host types via `@genType.import` on ReScript abstract types, and One reported **0 errors, 0 warnings** and built the web app. The standalone sample now also passes using the downloaded checksum-verified exact compiler and ordinary-named primitive externals. Still no supported native release build or launch.

### Porffor native AOT result

[Actual four-pipeline benchmark and raw results](results/porffor-51039915836/README.md): all 40 correctness cases per pipeline and all 60 measured checksum series passed. On one CI runner, the same ReScript TypeScript body with annotations preserved had **1.03–1.33×** median throughput versus same-extension erased input, all ten median ratios above parity. Real native binaries were about 1.09 MB and cold process median startup was ~2.57 ms for typed output. This supplies a promising independent annotation-only control. Do not rank it directly against the Bun or Static Hermes runs without matched-host measurement.

The [matched typed/erased Porffor C and x64 disassembly](benchmarks/porffor/local-codegen.md) provides strong causal evidence: the exact numeric kernel's native symbol has 99 static instruction lines typed vs 220 erased, and the typed version lacks the erased generic compare/ToNumeric calls. Both still use boxed arguments and integer conversion. This is not a dynamic instruction count or universal safety/performance claim.

### Static Hermes native AOT result

[Actual four-pipeline benchmark, raw results and C-code proof](results/static-hermes-51039915836/README.md): all 40 correctness cases per pipeline and all 60 measured checksum series passed. Static Hermes's TypeScript frontend strips annotations. After removing source-location comments, its emitted C for all three ReScript input forms is byte-identical, confirming this path is an untyped AOT control rather than a type-informed one. Native ELF ~70 KB **plus** required shared Hermes libraries; readiness median ~6.94 ms, not directly the same startup metric as Bun or Porffor. No direct engine ranking from different hosts/drivers.

### Porffor optimization flags and internal type ablation

[Second native run with explicitly pinned Clang/lld](results/porffor-tuning-51050091989/README.md): all nine pipelines passed 40 correctness cases each and all 135 measured checksums. Typed vs physically erased default geometric mean **1.244×**; against unchanged typed source with `--no-opt-types`, **1.285×** (1.093–1.494×). All eleven selected C function bodies match the physical-erasure bodies byte-for-byte in the internal type-ablation mode. LTO + native CPU improved the typed baseline by about 7.1% geometric mean, at larger binary and substantially slower cached compilation; no universal speedup or cross-host ranking claimed. [Pinned-source optimization audit](notes/optimization-knobs.md).

### Sound typed Static Hermes attempt

[Stock typed TS frontend run](results/hermes-typed-51048358495/README.md): `-typed -parse-ts` fails on the built-in Flow TypedLib being parsed as TS, plus separate emitted TS syntax/conversion limitations; all ten isolated physically erased native kernels passed 15/15 each. No stock typed throughput exists. The [separately labeled local compiler patch run](results/hermes-patched-51051874794/README.md) passes positive and negative typed smoke checks, but only numeric (1/10 isolated kernels) compiles and executes with preserved annotations. Full typed TS still fails; nine isolated typed cases encounter parser or type system restrictions. Patched numeric 53.33M ops/s vs 50M matched-erased is not annotation-only evidence because typed mode introduces lexical wrapping. [Scope-matched control](results/hermes-scope-51055399897/README.md) with both inputs using explicit strict lexical scope and static builtins gives 71.43M ops/s for both typed and erased (1.000×); no-inline ratio 1.008×. Types change native C calls and comparisons but not demonstrable throughput here. The `-script` typed control fails because Array requires TypedLib. The previous untyped control remains valid.

## Additional native compilers and handwritten controls

[Handwritten baselines](results/handwritten-baselines/README.md) compare independent idiomatic JavaScript and exact annotation-erased handwritten TS. All measured samples in the valid Bun, Porffor and stock Hermes pipelines agree with the oracle. Bun's physically erased handwritten .ts fails strict type checking in AOT (TS18048); identical stripped bytes with .mjs extension and internal type erasure both pass. Independent JS comparison is not an annotation-only control.

**Scriptc 0.6.0:** [Actual native results and LLVM](benchmarks/scriptc/README.md). Three full-suite pipelines pass 45 measured series; generated typed and erased TS and erased handwritten TS fail strict checker. All six isolated exact numeric inputs compile natively and pass correctness. Typed ReScript numeric **2.99×** same-body physical erasure (3.35× preceding repeat), with actual native double arguments and fewer dynamic helper call sites. Full emitted typed suite not verified.

**Perry 0.5.1665:** [Six verified native pipelines](results/perry-51057762743/README.md), 90 measured runs. No JavaScript modules routed to fallback; typed records +20.6%, AST +23.8%, options +31.1%, but variants −70.7%, states −68.0%, within one same-host run. [Exact LLVM trace](results/perry-51058946059/README.md) identifies extra guarded dispatch and loss of direct specialized i32 calls in the typed variant loop, plus constructor-return checks in typed states; this is concrete evidence of code generation differences, not an isolated causal proof. 

**Strict-local emitter follow-up ([ReScript #9607](https://github.com/rescript-lang/rescript/pull/9607)):** [full native scriptc rerun and controlled handwritten TS ablation](results/scriptc-emitter-353a83/README.md). Actual CI-built compiler output passes strict TS 7.1.2 and all ten native scriptc kernels. Typed vs ordinary emitted JS geometric mean 6.00× on the same host; erased TS still fails checking. Much of the apparent advantage over handwritten TS comes from scriptc favoring a named function declaration over an equivalent module-level arrow function, not an inherent advantage from ReScript types. All 60 full-suite and 60 ablation measured samples match the oracle.
