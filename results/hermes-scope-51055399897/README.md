# Matched lexical-scope numeric control

[CI run 51055399897](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51055399897) green: same pinned locally patched shermes, Intel Xeon 6975P-C, Linux x64, four logical processors. Artifact 17546078505 SHA256 verified `4bc56d023599c44b88132b001b573bdd8408673dd902d71eb05a85c7281f0307`. [Raw results](raw/results.json), exact inputs and generated C in [codegen/](codegen/); runner path prefixes normalized.

The previous partial typed numeric benchmark compared the default automatic typed IIFE to global untyped functions, a scope confound. Here the exact generated numeric and mix bodies are untouched, both inputs explicitly use a strict IIFE and static builtins. Same-source physical erasure, 15 runs each, 1,000,000 iterations (longer than prior attempt to reduce Date.now quantization), three warmups/eight measured reps, 4 fixed checksum cases each. Independently test no-inlining and script flags.

| Mode | median / p95 ops/s | valid samples |
|--|--:|--:|
| typed + wrap | 71.43M / 71.43M | 15/15 |
| erased + wrap | 71.43M / 71.43M | 15/15 |
| typed + wrap + noinline | 66.67M / 67.23M | 15/15 |
| erased + wrap + noinline | 66.12M / 66.67M | 15/15 |
| typed + wrap + script | unsupported: Array type requires TypedLib | 0 |
| erased + wrap + script | 71.43M / 72.07M | 15/15 |

Every reported sample validated. Default matched scopes give **1.000×** throughput. No-inline typed/erased ratio is 1.008×, too small to attribute confidently given timing granularity. This is not a general typed-mode speedup, and no native benchmark exists for the other nine unsupported typed kernels.

C codegen nevertheless differs. In [noinline typed](codegen/typed-wrapped-noinline/generated.c) numeric function _14_numeric calls _13_mix directly, using direct double comparison; in [noinline erased](codegen/erased-wrapped-noinline/generated.c) _3_numeric uses `_sh_ljs_call` and `_sh_ljs_less_rjs_inline`. Both default scope-matched variants inline numeric/mix. The full typed C includes additional TypedLib support. An instruction change is not by itself proof of a performance advantage.

**Conclusion:** for this exact ReScript output and pinned Hermes, standard TS type conversion is immature, stock typed TS even fails the smoke, patched compiler accepts one of ten exact isolated kernels, and matched numeric throughput is parity. The relevant compiler bug fix is the [local patch](../../benchmarks/static-hermes/typed-prelude-flow.patch), not a new Flow emitter; bigger compatibility work is needed for arrays, unions and records. Keep Hermes's valid untyped results separate and do not infer general typed performance from this probe.
