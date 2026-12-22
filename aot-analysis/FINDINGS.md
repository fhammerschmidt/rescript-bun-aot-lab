# AOT analysis: typed versus annotation-only erased

## Toolchain and reproducibility

Official Bun 1.5.0, runtime revision `1.5.0+9749a871a`, [exact source commit](https://github.com/oven-sh/bun/tree/9749a871ac9f4fec0bc51eea60116890314e5e37). Linux x86-64 binary npm package `@oven/bun-linux-x64@1.5.0`, tarball SHA256 `ad27ca7de655a39872dbc6827bb41cd1bdc321eeeacb6d84861d28908784f7b6`. Node 24.24.0, Linux kernel 6.18.64. The real CLI confirms `bun compile` is experimental AOT, shorthand for `bun build --compile --aot`, distinct from bundling JS for JIT.

    BUN="$(./install-bun.sh /tmp/bun-aot-1.5.0 | tail -1)"
    export BUN OUT="$(mktemp -d)"
    ./run.sh

Fixtures have runtime CLI inputs; all three variants (typed TS / exact annotation-erased TS / erased JS) actually compile and match JIT output. The erasure expressions are deliberately specific to the fixture code, not a general TS compiler. `--aot-out` emits binary BTIR serialized IR; `--aot-symbols` enables actual function symbols on ELF, used for scoped objdump. Neither of these are public stability guarantees. Compiler report counts are site classifications, not executed instruction counts or performance measures.

## Experimental observations

| fixture | mode | by-name | tested | free | proven calls | guard sites |
|---|---|---:|---:|---:|---:|---:|
| local records | all three | 0 | 1 | 3 | 1 | 1 |
| numeric JSON boundary | all three | 0 | 2 | 0 | 0 | 2 |
| higher-order calls | all three | 0 | 1 | 0 | 0 | 1 |
| mixed local + JSON | typed TS | 4 | 2 | 4 | 2 | 5 |
| mixed local + JSON | erased TS | 2 | 2 | 3 | 1 | 2 |
| mixed local + JSON | erased JS | 2 | 2 | 5 | 1 | 2 |

Mixed typed output reports two additional by-name accesses in the local loop and a fromJSON leaving guard. Native symbols have separate compute and fromJSON SlowBody only in typed; erased only has sumLocal and module entry, consistent with different inlining. A leaving guard is a possible transfer to slow code, not a measured runtime failure. The additional internal flag `--aot-erase-types` on unchanged mixed typed source yields byName2/free5/proven1, same checksum 9996 17. It still rejects invalid TS2322; it is not a workaround for failing emission. The arithmetic test intentionally passes a runtime JSON string to a number declaration and compares JIT; no semantic change.

### Real machine code

Locally-created homogeneous records in typed and stripped TS/JS all show fixed offset property loads and specialized numeric operations in sumLocal:
```asm
mov    0x10(%r9),%r10
add    %r10,%r10
xorps  %xmm1,%xmm1
cvtsi2sd %r10,%xmm1
mov    0x18(%r9),%r9
xorps  %xmm2,%xmm2
cvtsi2sd %r9d,%xmm2
addsd  %xmm2,%xmm1
addsd  %xmm1,%xmm0
```
Both retain layout/array checks and slow helper calls. Thus fixed offsets, integer doubling then float conversion and addition can be inferred WITHOUT annotations. The normalized symbol-specific inspection showed 503 typed versus 504 erased instruction lines, branch-offset difference after 59 matching lines. Not byte-identical entire function. No measured speed claim.

### Real checked-in upstream emitted implementations (not locally generated)

Before workspace recovery, the exact checked-in snapshots Arith, Rec, Shape, Expr at ReScript PR #9211 commit d5158ff0ac33987b4d141c6ce06372b7b5807de8 were compiled with real Bun AOT, source annotation-erased with Node stripTypeScriptTypes({mode:"strip"}) preserving .ts extension. Both AOT and JIT produced same CLI n=99 checksums total 9900, area 497405.86, count 396, arith 8786.25. Typed free accesses 7, provenWithoutAnyTest 5, proven calls 5; erased free 4, provenWithoutAnyTest 3, proven calls 6. Both byName 0 tested 4 and 5 guards. Shape.area was separate symbol only for erased, recursive Expr.size present both. Shape.area guard copies 2 typed vs 3 erased.

Actual recursive Expr.size layout-check sequence before TAG in typed:
```asm
mov 0xc(%rbx),%eax
add $0x3,%eax
cmp $0x2,%eax
jae slow
```
Erased:
```asm
mov 0xc(%rbx),%eax
add $0x3,%eax
lea 0x5(%r14),%ecx
cmp $0x3,%eax
jae ...
bt %eax,%ecx
jae slow
```
Both then fetch TAG via fixed offset mov 0x10(%rbx),%r15. This is a concrete annotation-only simplification of actual shape-check code, not a throughput claim. Re-ran this exact snapshot inspection following an executor reset; the same results were reproduced. See upstream-reports.json and upstream-typed/erased.asm.txt. Reproduce with inspect-upstream-snapshots.sh (optionally RESCRIPT_SOURCE pointing at the pinned checkout).

### Speculative Bun int32 (not ReScript emitter behavior)

Separate actual AOT builds of wrapping sum (x+y)|0 using Bun int32, number, and untyped same TS suffix matched JIT at 2147483647+1 = -2147483648, -2147483648-1 = 2147483647, -3+1=-2, 1234-112=1122, CLI inputs 2147483648+0 and -2147483649+0 converted to int32. Removing explicit result coercion changes the first two results to 2147483648 and -2147483649. int32 without result wrapping failed TS100031: range -4294967296..4294967294, write (x+y)|0. Actual int32 emits separate fast function and GenericCallEntry; fast body `lea (%rdi,%rsi,1),%eax; ret`. Number/erased inline wrapping into module and use `add %eax,%r12d` (32-bit native). No speed assertion or recommendation to replace wrapping. ReScript's existing emitter produces number for both ints/floats, not int32. A Bun-specific future integer representation is a separate hypothesis requiring boundary/overflow/foreign-data testing.

### Source inspection

Exact pinned release source files read and inspected:
- [lower/types.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/aot/lower/types.rs) imports checker shape/fact machinery and maps checker types into IR type table. It queries kept facts and type shape including tuple/Int32.
- [compile/lower_stage.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/aot/compile/lower_stage.rs) processes checked file roles, errors and lowering; compilation not syntax erasure.
- [report/guards.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/aot/report/guards.rs) enumerates engine TypeTestRecord sites, sorted by position and distinguishes leaving to a slow version from a rejoining check.
- [emit/functions.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/aot/emit/functions.rs) serializes IR function records into sections; [options_types/aot_options.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/options_types/aot_options.rs) includes ir_output_path. Actual binary exposes --aot-out and --aot-symbols.
- [exe_format/image.rs](https://github.com/oven-sh/bun/blob/9749a871ac9f4fec0bc51eea60116890314e5e37/src/exe_format/image.rs) defines executable sections including payload. Default executable has no user function symbol from this fixture; symbol option is necessary here.

Recommendation: annotation preservation can alter layout tests and calls, sometimes beneficial, sometimes not; Bun inference is already strong for local closed-world code. Separate exact annotations-erased control from JS-vs-TS emitter structure before drawing conclusions. Do not extrapolate to One native or the full benchmarks without independent validation.

Restored after executor reset: the main controls, snapshot controls, and wrapping int32 fixture were re-run successfully. See raw-reports.json, control-results.txt, upstream-reports.json and wrapping-reports.json/results, plus local and upstream symbol-scoped assembly excerpts. To reproduce wrapping run `BUN=/absolute/bun ./wrapping.sh`; the script regenerates typed/erased fixtures, compiles all and verifies the six boundary inputs and negative compile.
