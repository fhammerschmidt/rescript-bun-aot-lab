# Bluesky development tooling

Two distinct datasets:

- Historical schema 2 compares TS7/TS6/Bun on the original project only. Its pinned data and harness are retained.
- Schema 3 compares the original project at `9d1a840` with the actual migrated project at `250bacd`, on one runner. The latter is not a layout-normalized translation and has residual TypeScript/native boundaries. Neither is a native performance measurement.

Run the paired workflow (also triggered by changes to this directory in a PR), or prepare both exact clean checkouts and frozen installs, compile checked-in locales with `pnpm intl:compile`, then run:

```sh
node benchmarks/tooling/paired.mjs ORIGINAL PORT OUTPUT
```

The exact application revisions, lock SHA-256, compiler preview, and tool versions are in `paired-pins.json`. The output is `paired-results.json`. The validator rejects incomplete runs; `TOOLING_SMOKE=1` is an untimed configuration/discovery control, not a result eligible for publication. Each sample rotates the order of the two projects, without parallel jobs. Installation, scope discovery, cache setup, clean-up, and negative controls are excluded from measured intervals.

- **Actual project:** original `pnpm typecheck` versus port clean `pnpm res:build && pnpm typecheck`. Carries actual mixed TS configuration scope, including test roots. The latter emits JS and checks catalog/widget requirements before the three residual TS checks.
- **Production-only:** each platform's actual TS configuration is extended in-place with an explicit filtered root list; removes test-like roots and port emitted JS roots, not genuinely reachable runtime dependencies. The original notification fixture is reachable from Storybook, so remains in the graph. The port runs a clean ReScript production build (one compiler across variants) before residual TS checks. Report resolved/roots counts and phase times; don't read these as identical compiler workloads.
- **Edit loop:** fresh primed web TS incremental cache every sample, plus ReScript incremental compilation on the port. No-op, equivalent numeric leaf body edit and compatible shared public profile type edit (including the port's compatibility declaration). The changed source is restored; executable JS output must equal its clean reference. No full-platform readiness claim for a web-only residual checker.
- **Format:** authored production source under src/modules/packages only (excluding test-like paths and generated JS). Includes declarations and interfaces and checked-in generated icon source. Each file receives the same leading-blank perturbation on its own source bytes; writes must visit all and own-output clean checks must pass. Deliberate dirty files must fail checks. This measures a real language-specific source workload, not equal source size or identical formatter work.
- **Not compared:** syntax-only TS emit is retained as historical baseline, not mixed with ReScript's typecheck+emit. Original tests are 263 suites / 3,196 cases, port 690 / 5,717; the test-inclusive workloads are not identical and are excluded from the production-only lane. An exact matched structural baseline is a future task, not claimed here.

Three samples are intentionally modest: p95 is the sample maximum, not a robust tail estimate. Only a complete validated same-run result appears in the paired dashboard. No failed/partial measurements or cross-run ratio are published.
