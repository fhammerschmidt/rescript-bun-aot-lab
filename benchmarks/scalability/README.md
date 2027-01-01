# Compiler scalability reproduction

A standalone, generated workload for comparing ReScript and the native Go-based TypeScript compiler. No application, React, Bluesky, or binding packages are needed.

## Run locally

Requires Node.js 24+ and npm. The pinned ReScript release ships native packages for Apple Silicon macOS and Linux x64/arm64; Intel macOS is not supported by this pin. Run on a quiet machine with no other builds running.

```sh
cd benchmarks/scalability
npm ci --ignore-scripts
npm run benchmark
```

By default the harness benchmarks 28, 280 and 2,800 authored modules, four samples per phase. It prints a median table (milliseconds), and saves raw measurements, min/max, source and binary hashes, platform and compiler versions, and correctness check evidence in a fresh timestamped `scale-output-*` directory. Generated source and caches are kept there for inspection. Installation and semantic verification are outside the timed regions. Use the same Node release and workload options for each machine, and compare the lanes within each run rather than ratios of absolute times across machines.

Fast smoke test:

```sh
SIZES=28 SAMPLES=1 npm run benchmark
```

Custom run:

```sh
SIZES=280,2800 SAMPLES=6 OUT=scale-output-mac npm run benchmark
```

The output directory must be new. A completed run has `results.json`; `partial.json` is a checkpoint, not a finished result. Share the completed JSON when reporting a result. Do not commit generated projects, caches or local results.

## What is measured?

The lockfile pins official npm ReScript 13.0.0-alpha.8, its matching runtime, and TypeScript 7.1.2. Native compiler binaries are selected by platform. The runner invokes each compiler directly through its Node CLI wrapper, not through an npm subprocess. Separate TS check-only and TS check+emit lanes distinguish type checking from JS emission; TS emits JS itself, not via a second transpiler.

Each language gets N authored implementation modules. A shared record/variant module has N−1 direct dependents. Module i imports Shared and the smaller numbered modules floor(i/2) and floor(i/3), deduplicated. Every import edge is used. Record updates, variant/switch logic and integer-range inputs are matched across the implementations. No TS façade or reduced ReScript prelude is used.

Four phases:
- Cold: remove the application build caches and emitted JavaScript, then build. Installed toolchains and OS filesystem caches remain warm.
- Warm no-op: repeat the command without edits.
- Leaf body edit: change one constant in a module with zero dependents.
- Shared type edit: add an optional member to the shared record, which every numbered module uses.

Every timed edit is reverted and rebuilt before the next phase. Order rotates across lanes and samples. The runner checks actual import graphs, compares deterministic runtime values from every module against an independent reference, checks restoration of emitted JS/source hashes, and requires actual type errors for negative controls in both the leaf and the shared type. TypeScript's no-emit lane uses Node type stripping for the untimed runtime checks; the emit lane executes its emitted JS.

This is a synthetic workload, not a claim that the languages have identical semantics, optimizers or artifact formats. Compare the two emit lanes for the closest build-readiness comparison. The check-only lane provides additional context. The tests do not measure bundling, editor/watch latency, UI code, or a full product build.

## Keep the program size fixed; change the physical module count

The usual size sweep increases both modules and total authored work. To investigate the cost of module granularity separately, run:

```sh
PACKING=2800 SIZES=280,2800 npm run benchmark
```

This keeps 2,799 logical work units plus the shared type module in both variants. Each unit has a distinct named type, score function and evaluation function, and the same logical dependency edges and runtime inputs in each language. The 280-file variant packs the work units into 279 files of ten or eleven units each, plus Shared. The 2,800-file variant has one work unit per file. References within a physical module become local calls, while references across modules retain real imports. The harness verifies those actual physical import graphs and the same complete runtime output and leaf-edit output across both sizes, and alternates the order of the sizes between samples.

This is still a synthetic experiment: changes to file boundaries also change cross-module edges, optimization opportunities, and the size of the file that must be recompiled after a leaf edit. It does not isolate a particular compiler phase. The output records both logical and physical graph sizes and actual authored byte counts.

For a quick packed smoke test:

```sh
PACKING=28 SIZES=4,28 SAMPLES=1 npm run benchmark
```
