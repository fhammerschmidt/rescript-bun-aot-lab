# Patched typed-TS frontend experiment

[CI run 51051874794](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51051874794) green (upstream d741d1a662e05318f610a23829ffffa97a700b6f **plus** the local TypedLib parser patch). Exact diff and SHA in [codegen/](codegen/). Artifact 17545172529 ZIP digest verified `0fc4282464fbcfc90d6e3e334002eefba35bb94b8298bc7e1b5c4793db70e137`. Intel Xeon Platinum 8573C, Linux x64, 4 logical CPUs, Clang 18.1.3. Runner checkout paths normalized. Positive typed smoke emitted real native binary printing 42 and wrong-type negative failed with a typed diagnostic. The patch changes compiler setup only.

## Full benchmark (n=20,000)

Five untyped native pipelines passed all 40 fixed checksum cases each and all 75 measured checksum series, including same-body erased with `-fstatic-builtins` forced on. [Raw summary](raw/summary.json), [per-stage samples](raw/). Typed emitted TS fails at readonly field syntax; handwritten TS fails TS2Flow TSTypeLiteral and TSUnionType. CI green means the experiment ran and captured diagnostics, **not** that typed full compilation succeeded.

## Isolated exact kernels (n=200,000)

Only numeric compiles and executes in patched sound typed TS mode; all 15 independent runs pass four fixed checksum inputs and measured-seed checksum. The other nine typed workloads have actual compile diagnostics. Each of the 20 erased control groups passes 15/15, including static-builtins matched controls; see [isolated summary](isolated/summary.json) and each raw kernel JSON.

| Workload | Typed result |
|:-|:-|
| numeric | Native, 15/15 correct |
| records, states, UI | readonly object field parsing |
| variants, AST | TSUnionType conversion unsupported |
| options | grouped union parser error |
| tail | inferred implicit undefined return despite infinite loop plus explicit return |
| closures | Array<any> not assignable to Array<number>; generic map inference |
| collections | Array<any> mismatch; typed Array.sort absent |

Numeric median 53.33M ops/s vs matched erased 50M (1.067×); Date.now resolution and optimizer scope confound mean this is **not a demonstrated annotation-only speedup**. Typed mode wraps script in an IIFE by default, allowing local mix/numeric to inline; erased top-level functions are global. Type representation also differs. Native C shows specialized double arithmetic and direct operations in typed C, while erased C contains dynamic global mix lookup/call and numeric compare helpers. Exact native C for [typed](codegen/numeric-typed.c), [erased](codegen/numeric-erased.c), and [erased with matching static builtins](codegen/numeric-erased-static-builtins.c), plus input scripts. See separately scoped numeric experiment planned to distinguish global vs local binding. No broader type benefit or complete app support established.

The stock compiler still fails even the simple smoke; see [unmodified result](../hermes-typed-51048358495/README.md).
