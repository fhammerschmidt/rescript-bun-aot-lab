# Initial sound typed TS attempt — unmodified Static Hermes

[GitHub Actions run 51048358495](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51048358495), pinned upstream `d741d1a662e05318f610a23829ffffa97a700b6f`, Ubuntu Linux x64, AMD EPYC 7763, four logical processors, optimized source build. [Raw isolated results](raw-results.json) (artifact 17544380609 ZIP verified SHA256 `20d2907fac2567bb98dbe9931352a3a7f9799096f422afd9127015d0c5a7a25e`, checkout path prefix shortened); [job-log summary](summary-from-log.json) also retained. Full combined benchmark was skipped because validation failed; isolated ten-kernel suite ran independently.

**Zero typed kernels compiled.** All ten physically erased kernels built native executables and each passed all 15 independent correctness-plus-runtime-checksum samples (four fixed cases per sample, 200,000 workload iterations, three warmups, eight repetitions). No typed throughput or size should be inferred.

- A minimal annotated numeric function fails before reaching user code: `TypedLib:46:6: error: '(' expected in method definition`, at `map<U, This>(`. Numeric, tail recursion, closures and collections fail identically.
- Records, immutable states and UI fail at `readonly` in emitted object types.
- Variants and recursive AST fail with `ts2flow: unsupported node conversion for TSUnionType`.
- Options fail parsing the grouped union.

Source diagnosis: [shermes.cpp prelude parsing](https://github.com/meta/hermes/blob/d741d1a662e05318f610a23829ffffa97a700b6f/tools/shermes/shermes.cpp#L817-L853) converts user's TS AST to Flow, then parses the built-in Flow TypedLib with the same TS parser context. This is a front-end issue, not a performance result. For the next experiment there is a narrowly scoped local compiler patch selecting Flow while parsing TypedLib then restoring original parser context. The patch changes compiler setup only, not the emitted ReScript program. More complex TS type conversion remains an independent limitation. [Local patch](../../benchmarks/static-hermes/typed-prelude-flow.patch). No upstream changes.

The original and patched compiler results must remain distinguishable; even if some patched typed kernels succeed, stock pinned TS support did not.
