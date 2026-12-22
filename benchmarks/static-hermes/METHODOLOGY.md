# Benchmark protocol

Node 24 runs the exact checked-in ReScript JS and same-body physically erased artifacts through the native `shermes` tool. All variants retain the kernel bodies unchanged; the adapter removes only ESM export syntax because these exact samples have no imports. The handwritten TS baseline is mechanically stripped by Node. The TS source variant asks Hermes to strip TypeScript annotations itself; it is **not typed AOT**.

Input policy: no undocumented argv/STDIN API is assumed. The four correctness pairs run in each binary and must match the independent handwritten TS reference. Throughput inputs use n=20,000, three warmups and eight timed repetitions, with seed selected from the runtime clock and recorded. Each checksum series is independently recomputed by Node using the recorded seed; mismatches are excluded. This differs from the original fixed seed across pipelines, so compare as exploratory only. If `performance.now` is unavailable the driver uses Date.now; zero-duration samples are not converted to fabricated rates. Fresh process readiness is measured to a stdout sentinel before executing workloads, not startup+exit as in the Bun benchmark, and may be affected by stdout buffering. Also record whole process wall time. Peak RSS from GNU time, executable bytes (shared runtime dependencies in ldd.txt must be counted separately), five AOT compile trials, all raw samples and p95/median. No GC event/pause claim from RSS. C codegen and native symbols are captured when feasible; a failed emission is recorded. Do not mix host timing from different machines.

Run:
    
    bash benchmarks/static-hermes/build.sh
    export SHERMES="$PWD/.toolchain/static-hermes/build/bin/shermes"
    node benchmarks/static-hermes/run.mjs

Result artifact: benchmarks/static-hermes/.work/results.json plus compile logs, standalone adapters, emitted C, symbols and executable file/ldd metadata. Do not commit native binaries. Missing compiler/parser/semantics fails visibly with diagnostics. CI must preserve the artifact even if a stage fails.
