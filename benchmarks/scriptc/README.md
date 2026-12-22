# Vercel scriptc native AOT companion

Pinned official [scriptc 0.6.0](https://github.com/vercel-labs/scriptc/releases/tag/v0.6.0), source commit [1d5dca96bc375774e3ef75cbaf3e417380bcdfc3](https://github.com/vercel-labs/scriptc/tree/1d5dca96bc375774e3ef75cbaf3e417380bcdfc3), Linux x64 GNU archive digest cc136a803a89bbec52a2816666a0bf0cdbe25cda1676ca89c7161b61fbc9458d from [official release](https://github.com/vercel-labs/scriptc/releases/expanded_assets/v0.6.0). The binary includes a native compiler and LLVM helper; host clang is a linker driver. On same-host Linux x64 without clang, the provided GCC linker adapter strips only the checked same-host clang -target pair; the object and precompiled runtime still come from scriptc.

This driver compiles the exact six input files with the original benchmark driver (only the kernel import path changes), default scriptc release/-O2 backend. Node islands are forbidden by coverage gate; native dynamic values (reported by coverage) are not Node/QuickJS interpretation. No fallback is requested. Native ELF and four input × ten workload checks must pass. Warm-ups3, repetitions8, 15 fresh processes, median/p95 throughput, startup/peak RSS, executable bytes and repeated compile time. No unofficial source rewrites. Preserve strict TS diagnostics rather than pretending a physically erased .ts or incomplete emitted annotations automatically pass TypeScript checking.

From repository root, after exact PR compiler generated all artifacts:

    export SCRIPTC="$(bash benchmarks/scriptc/install.sh /tmp/scriptc-0.6.0)"
    export SCRIPTC_OUT=/tmp/scriptc-results
    node benchmarks/prepare-handwritten.mjs
    node benchmarks/scriptc/run.mjs

If clang is unavailable on Linux x86-64 GNU, `export SCRIPTC_LINKER="$PWD/benchmarks/scriptc/gcc-linker.sh"`. LLVM codegen still performed by scriptc, no C application compiler. Override RES_JS, RES_TS and RES_ERASED for pinned generated artifacts. `--print=diagnostics --fail-on=node-islands` coverage gate, native ELF, checksum match. See results.json and per-lane coverage/build artifacts and LLVM IR for compiled lanes. Compile/runtime results are distinct from source-level feasibility; failures excluded.
