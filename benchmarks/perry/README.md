# Perry native AOT experiment

Pin: @perryts/perry-linux-x64 0.5.1665, SHA512 integrity checked on install. GitHub release v0.5.1665 references commit 08b384fa365bf1a656498f629f97d6a9e688cffd.
Run via branch CI or `PERRY=$(bash benchmarks/perry/install.sh /tmp/perry); export PERRY; node benchmarks/prepare-handwritten.mjs; node benchmarks/perry/run.mjs`.
Driver changes only: static named imports/direct calls, omit unsupported process-memory APIs; GNU time measures peak RSS. Kernels copied byte-for-byte from exact recorded ReScript emit output or handwritten fixtures. Default CPU native, cache off, safe floating-point semantics. No V8/interpreter row to enter native plots; compiler routing evidence must be inspected. All 4 × 10 correctness checks and every measured checksum must pass; optional per-kernel import driver is a separate scope, not full suite. Compiler help and native symbols/lowering reports are saved separately.
