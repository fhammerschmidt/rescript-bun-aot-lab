# Porffor optimization flags — native AOT

[GitHub Actions run 51050091989](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/runs/51050091989) succeeded. Pinned Porffor alpha 28 728a70c372c220cd3ec22f6e274879825e5198c5, Clang 18.1.3 and lld-18, Node 24.24.0, AMD EPYC 7763 x64 (4 logical CPUs). Verified artifact 17544521004 ZIP SHA256 `87c686fd0fcc209941eb29d7e530b9ef16d7c4690fa0690db8960bd5b11e1b0b`; [raw summary](raw/summary.json), all 135 raw measured samples split by pipeline in [raw/](raw/), checkout and runner-temp path prefixes normalized. Nine true native ELF pipelines, all 40 fixed checksum cases each and all 135 measured checksum samples passed; errors=[].

Same runner, same exact ReScript output, 15 runs, 20,000 workload iterations, three warmups, eight repetitions. Explicit host compiler/linker flags, preserving type-related and runtime semantics. LTO and CPU-native compilation are opt-in. No cross-host speedup claimed. Compile timings mix cold build and cached split-unit rebuild; p95 is maximum among five trials. `--march=native` output is not generally portable.

| Native configuration | Typed vs erased geometric mean | Typed vs typed baseline geometric mean | Erased vs erased baseline geo mean |
|:-|--:|--:|--:|
| default (no LTO) | 1.244× | 1.000× | 1.000× |
| --flto | 1.176× | 1.041× | 1.101× |
| --march=native | 1.230× | 1.012× | 1.023× |
| combined | 1.179× | 1.071× | 1.130× |

Geometric mean of each workload's median throughput ratio, not a weighted application throughput. Typed code wins all ten medians in every matched flag setting. Against its own default, typed combined improves options +20.9%, recursive AST +14.6%, closures +8.7%, but numeric -3.1%; the typed LTO-only gain spans -5.7% to +14.2%. Native-only gains are small; do not conclude universal improvement from one host.

| Typed configuration | executable bytes | compile median / p95 ms | startup median ms | max RSS median KiB |
|:-|--:|--:|--:|--:|
| baseline | 1,079,208 | 886 / 13,629 | 3.31 | 16,940 |
| LTO | 1,101,096 | 11,094 / 18,621 | 3.39 | 17,808 |
| native CPU | 1,103,144 | 936 / 13,618 | 3.31 | 16,960 |
| combined | 1,175,080 | 14,057 / 21,398 | 3.39 | 17,708 |

**Type causal control:** `--no-opt-types` uses exactly the original typed .mts source unchanged, toggles only Porffor optimizer type use; all correctness checks and 15 measured samples pass. Typed default baseline geometric mean is **1.285×** this internal type-ablation throughput (1.093–1.494× across ten). This is a more direct causal test than comparing different source text; both erasure variants have the same executable length, but measurement differences remain, so avoid equating runtime timings byte-for-byte.

[Generated C hashes](codegen/function-hashes.json) compare 11 matched kernel functions: all eleven selected body hashes are byte-identical between physical erasure and optimizer-side type ablation. The numeric body 613 bytes typed vs 1,087 erased (both erasures) contains fewer dynamic type conversion and comparison paths; mix 451 vs 939. Exact [typed numeric](codegen/rescript-ts-baseline-numeric.c), [physical erasure](codegen/rescript-ts-erased-baseline-numeric.c), [optimizer-side erasure](codegen/rescript-ts-no-opt-types-numeric.c). These are actual C function-body excerpts, not dynamic instruction counts. Additional optimizer flags affect C compilation after those bodies are emitted; no new native disassembly claim is made.

Recommendation: keep type preservation, use LTO selectively on release builds where costs fit. For this run, combined flags deliver modest (~7%) further typed improvement at ~16× warm-ish median compilation cost and ~9% executable growth; the hidden type-ablation result is much stronger evidence for the ReScript TS backend than enabling native flags alone. PGO remains untested. See [source audit](../../notes/optimization-knobs.md).
