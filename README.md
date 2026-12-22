# ReScript × Native AOT

[Live benchmarks](https://fhammerschmidt.github.io/rescript-bun-aot-lab/)

Investigating the [experimental ReScript TypeScript emitter](https://github.com/rescript-lang/rescript/pull/9607) with Bun, Porffor, Static Hermes, Perry, scriptc, TSN and the Node.js baseline. Three benchmark suites use ordinary ReScript builds with the exact standard library and runtime. All engines run sequentially on one runner per workload.

## Reproduce

On Linux x64 with Node 24.24.0 and the required native build tools:

```sh
bash benchmarks/prepare-current.sh
bash benchmarks/run-current.sh bun # or node, porffor, hermes, perry, scriptc, tsn
```

For the independent js-compiled suite, run `bash benchmarks/macro/run.sh crc32` or `bash benchmarks/macro/run.sh pipeline` in a fresh checkout. For the selected JetStream 3 Navier–Stokes workload (not the official suite score), run `bash benchmarks/macro/run.sh navier`.

The exact preview revision is pinned in `benchmarks/current-compiler.json`. The [current GitHub Actions workflow](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/workflows/current.yml) runs all engines and retains raw measurements as artifacts. The dashboard publishes only complete, verified lanes from that revision. See `benchmarks/baseline-provenance.json` for agent-written baseline provenance.

The separate `one/` prototype explores framework integration; native release builds are not yet verified.
