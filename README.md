# ReScript × Bun AOT lab

Experimental investigation of [ReScript #9211](https://github.com/rescript-lang/rescript/pull/9211), [Bun AOT](https://bun.com/docs/compiler/aot), and [One](https://onestack.dev/docs/introduction). This is an experiment, not a release commitment.

## Status (December 22, 2026)

- **Bun:** genuine AOT was tested with version 1.5.0, runtime revision `1.5.0+9749a871a`. Type annotations can alter guards, call graphs and layout analysis; they are not automatically an advantage. Untyped locally constructed records also produced fixed-offset loads and specialized arithmetic.
- **ReScript:** pinned the exact experimental PR head `d5158ff0ac33987b4d141c6ce06372b7b5807de8`. Source-built OCaml 5.5.2 successfully. A cloud reset interrupted dependency installation before the experimental compiler was built; the fresh emitted TypeScript and the five-way performance comparison are still pending. Checked-in PR snapshots are a separate preliminary control, not a local build receipt.
- **One:** the pinned One 3.19.1 release built a real ReScript JS web app with typed state, spring and gesture. Browser interaction and the separate installed AOT graph/embedded compiler controls were verified. No native release build has succeeded. The Linux native path is not a suitable typed-AOT control.

The scratch reset also lost transient raw outputs. The recovery records distinguish observed results from reconstructed source; no missing benchmark measurements are fabricated. The next run will produce new raw artifacts.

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
