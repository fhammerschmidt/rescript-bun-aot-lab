# Perry native AOT results: 51057762743

[Exact Actions run](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51057762743) passed; [original artifact](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51057762743/artifacts/17547850110), ZIP digest 56d1a1a4c9bb0be7a3cb49c614fef059bfc9d39024da48e6da188cbd4d94afb4. ReScript compiler commit d5158ff0ac33987b4d141c6ce06372b7b5807de8, benchmark commit 9a3891af9eace1042e39ef53a70d72d655720de7. Perry v0.5.1665 source [08b384fa365bf1a656498f629f97d6a9e688cffd](https://github.com/PerryTS/perry/tree/08b384fa365bf1a656498f629f97d6a9e688cffd).

All six full suites passed all 40 checks and 15/15 timed processes, with no error. Every compiler log records two native modules and **zero JavaScript modules**. ELF/file/link receipts included. Current Perry source confirms application-local JS resolves natively; interpreted third-party JS is rejected after removal of V8 ([resolver](https://github.com/PerryTS/perry/blob/08b384fa365bf1a656498f629f97d6a9e688cffd/crates/perry/src/commands/compile/resolve.rs#L955-L985), [node_modules route](https://github.com/PerryTS/perry/blob/08b384fa365bf1a656498f629f97d6a9e688cffd/crates/perry/src/commands/compile/resolve.rs#L1055-L1064)). These are native executable measurements, not V8 fallback. Exact inputs and configuration in summary.json; raw per-pipeline arrays preserve all timed rows from the artifact's results.json.

## Matched ReScript typed vs erased

| Workload | Typed median units/s | Erased median units/s | Typed relative |
|---|---:|---:|---:|
| numeric | 52,924,001 | 53,934,760 | -1.9% |
| records | 15,708,013 | 13,024,443 | 20.6% |
| variants | 7,843,682 | 26,765,933 | -70.7% |
| ast | 3,092,437 | 2,498,806 | 23.8% |
| tail | 56,839,052 | 57,293,580 | -0.8% |
| closures | 21,053,199 | 20,307,651 | 3.7% |
| states | 9,034,821 | 28,275,320 | -68.0% |
| options | 43,396,798 | 33,110,404 | 31.1% |
| collections | 11,077,275 | 11,016,868 | 0.5% |
| ui | 10,437,738 | 9,781,503 | 6.7% |

Annotations materially help records, AST evaluation, options and UI, yet materially hurt variants and state transitions. The same handwritten TS vs erased control also has substantial variants/states regressions, so this is not attributable merely to the ReScript TS printer. Direct field loads (compiler-reported static records) increase 22→42, but boxes increase 213→297 and unbox/coercions 64→82. Typed paths selected 0 and typed clones selected 0 in both; there is one reported typed dynamic fallback versus zero erased, and no broad typed-ABI claim is supported. JS and physically erased static report summaries match exactly. Handwritten typed/erased similarly increase field loads 14→28 and box records 147→191. These are counts of emitted lowering evidence, not execution-weighted GC counts or proof that any specific guard caused the measured regressions. Per-module rejection details in codegen/*-lowering-report.txt. Recorded native binaries are stripped (nm outputs no symbols), so no machine-code symbol comparison from this build; this report is actual compiler lowering output, not merely documentation.

Startup (typed/erased) 5.616/5.607 ms, executable 7,536,872/7,516,208 bytes, peak RSS median 53,052/52,980 KiB, uncached compile median 2.994/2.592 s.
All run rows are eligible under the correctness gate. Only compare within this run to attribute effects; runner variation and driver adaptation prevent a strict cross-engine speed claim. Timed driver uses named static imports/direct calls, identical source byte copies, GNU time RSS, performance.now in workload loop. Compilation uses --march native (the source-defined default for host), --no-cache, no fast-math.

Perry offers optional --type-check using tsgo for cross-file/generic facts, disabled by default; that is a distinct follow-up configuration, not the baseline above. See [CompileArgs](https://github.com/PerryTS/perry/blob/08b384fa365bf1a656498f629f97d6a9e688cffd/crates/perry/src/commands/compile/types.rs#L224-L228). --opt-report=json and --explain-lowering report actual representations with cache disabled. No optional TS checker or extra assumptions were used. Recommendation: retain typed TS as interesting experiment, but keep matched erase control and investigate variants/state boxing before claiming broad speed benefit.
