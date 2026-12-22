# Experimental design

The source representation and execution mode are independent variables. Hold runtime inputs and semantics fixed. Compare the experimental typed implementation against its annotation-only erased version with the same extension, not simply against independently generated JS. Where supported, Bun's version-specific internal erase-types flag adds a same-source diagnostic control.

Use input-dependent observable checksums and multiple seeds. Gate measurements on correctness across representative workloads. Measure cold process startup, in-process throughput after warmups, RSS high-water mark, compilation wall time, executable size, and GC telemetry only where a real counter exists. Keep raw samples; report medians and nearest-rank p95. Run measured processes serially. Cloud runner results are exploratory; don't claim small percentage fluctuations are significant.

Use genuine `bun compile` or `bun build --compile --aot`; ordinary executable bundling is not AOT. Use `--explain=json`, guards reports, serialized IR and function-scoped disassembly where possible. Compiler-reported categories are not executed instruction counts. Record any semantic mismatches or failed compilation instead of using a fallback silently.

One: separately verify emitted implementation, graph ingestion, compiler reports, native artifact and launch, worker dispatch and interaction. A web build or generic native host is not native AOT success.
