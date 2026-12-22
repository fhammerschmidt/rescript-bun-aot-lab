# Benchmark methodology

Node 24, pinned Bun/PR-built ReScript compiler. Four independent input pairs gate all 10 workloads against handwritten TS. Runtime parameters and varied seeds, observable checksums. Integer arithmetic is bounded; floating values use exact binary fractions. Tail recursion in handwritten code explicitly uses a loop (ReScript emits a loop). UI workload is data reconciliation, not renderer. Warmups then repeated work, median and nearest-rank p95 over 15 independent fresh processes with rotating order. Max RSS from process.resourceUsage().maxRSS (KiB on Linux); startup includes parent spawn and process exit overhead and is not disk-cache-cold. Throughput means workload input items/sec, not allocations. No GC pause claims from RSS. Compile timing includes bundling and linking. ReScript emission separate. Raw .work/results.json includes measured checksums and explain aggregates.

    BSC=/absolute/path/to/PR/bsc.exe node generate.mjs
    BUN=/absolute/path/to/bun node run.mjs

If emission fails, generated/emission.json records diagnostics; missing/incorrect pipelines explicitly marked. Annotation-only control uses Node stripTypeScriptTypes mode strip with identical .mts extension; additional internal causal control uses --aot-erase-types on exact typed source, preserving typecheck. RES_JS, RES_TS and RES_ERASED may override emitted artifacts; RUNS, N, WARMUPS and REPS tune sample count/size.

For iterative emitter experiments, `bash check-ts.sh` validates the generated implementation using native TypeScript 7.1.2. Pass an explicit source path to check a saved artifact instead. It is an independent strict check, not a substitute for each engine's own compilation or the correctness oracle. The original pinned emitter output fails TS7006 (implicit `any`); the script deliberately returns a nonzero status rather than suppressing it.
