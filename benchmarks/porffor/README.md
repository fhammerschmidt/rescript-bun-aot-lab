# Porffor native AOT companion

Pinned release [alpha-28 (728a70c372c220cd3ec22f6e274879825e5198c5, 2026-12-16)](https://github.com/CanadaHonk/porffor/releases/tag/alpha-28). The official [CLI](https://porffor.dev/docs) supports `porf native entry.mjs -o program` (native executable via C), `porf c` (C source, not a standalone executable), and TypeScript parsing/annotation hints without a full type checker. This is separate from Bun AOT and from WebAssembly targets. Official Linux-x64 archive [release digest](https://github.com/CanadaHonk/porffor/releases/expanded_assets/alpha-28): 4b429fc89d37c2b084abde58296c180d8b9fbe9c3959adaa37c4b97d53934dad; setup enforces it. The initial local download was interrupted by an executor disconnect; real execution still needs CI evidence.

Run from repository root; the committed exact source-built artifacts are available under results/exact-51034359004/generated. `benchmarks/generated/` must contain the same exact JS, emitted TS and strip-only .mts artifacts used for Bun. Alternatively set RES_JS, RES_TS and RES_ERASED to exact generated files from the full run. Use Node 24, GNU time, readelf/objdump on Linux and a host C/C++ toolchain.

    PORF="$(bash benchmarks/porffor/install.sh /tmp/porffor-alpha-28)"
    export PORF PORF_OUT=/tmp/porffor-experiment
    node benchmarks/porffor/run.mjs

The driver is derived from the Bun benchmark driver: only the process.memoryUsage/resourceUsage output fields are removed (GNU time -f %M measures peak RSS externally). Each kernel is copied byte-for-byte, with extension preserved and SHA-256 recorded. No kernel changes, minification, type stripping beyond the existing erased artifact, or substitution. Four correctness inputs (all 10 kernels), 15 fresh-process runs, 3 warm-ups and 8 repeats, measured checksums verified against Node reference. Compilation trials measure build elapsed time, executable size is stat bytes, startup is host spawn-to-exit wall time, throughput uses in-process performance.now. Report median/p95 and raw per process, host metadata. These are comparable within matched workload settings but not identical peak memory measurement to Bun's in-process API.

A native ELF receipt plus actual executable exit/output is required; a generated C file or wasm file is not success. TypeScript rows are explicitly the original typed or annotation-erased source submitted directly; no type-check promise. Type errors, unsupported APIs, compile failures, checksum failures and non-finite timing are excluded from summaries (raw evidence retained). No results claimed until execution.

For exact multi-pipeline reproduction on CI, see `ci-example.yml` (workflow example, not active).
