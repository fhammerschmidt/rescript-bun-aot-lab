# ReScript × Native AOT

[Live benchmarks](https://fhammerschmidt.github.io/rescript-bun-aot-lab/)

Investigating the [experimental ReScript TypeScript emitter](https://github.com/rescript-lang/rescript/pull/9607) with Bun, Porffor, Static Hermes, Perry and scriptc. One current benchmark set per engine, timed sequentially on the same runner.

## Reproduce

On Linux x64 with Node 24.24.0 and the required native build tools:

```sh
bash benchmarks/prepare-current.sh
bash benchmarks/run-current.sh bun # or porffor, hermes, perry, scriptc
```

The exact preview revision is pinned in `benchmarks/current-compiler.json`. The [current GitHub Actions workflow](https://github.com/fhammerschmidt/rescript-bun-aot-lab/actions/workflows/current.yml) runs all engines and retains raw measurements as artifacts. The dashboard publishes only complete, verified lanes from that revision. See `benchmarks/baseline-provenance.json` for agent-written baseline provenance.

The separate `one/` prototype explores framework integration; native release builds are not yet verified.
