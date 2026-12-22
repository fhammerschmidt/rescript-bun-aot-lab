# Static Hermes (native shermes)

Pinned upstream: [meta/hermes static_h d741d1a](https://github.com/meta/hermes/tree/d741d1a662e05318f610a23829ffffa97a700b6f), observed 2026-12-22. The official README distinguishes `shermes` ahead-of-time native compilation from ordinary `hermes` bytecode. Its sound static-typing mode is Flow-based. TypeScript's structural types are not a sound static layout guarantee; the untyped TS frontend strips annotations. See [typed-language documentation](https://github.com/meta/hermes/blob/d741d1a662e05318f610a23829ffffa97a700b6f/doc/TypedLanguage.md), [TypeScript stripping](https://github.com/meta/hermes/blob/d741d1a662e05318f610a23829ffffa97a700b6f/doc/typescript-stripping.md), [build instructions](https://github.com/meta/hermes/blob/d741d1a662e05318f610a23829ffffa97a700b6f/doc/BuildingAndRunning.md). The public legacy release assets do not establish availability of this native compiler. We build its source, not a bytecode substitute.

## Reproduce

On an Ubuntu x64 CI runner with CMake, Ninja, clang/clang++, GNU time, git and Node 24:
    
    bash benchmarks/static-hermes/build.sh
    export SHERMES="$PWD/.toolchain/static-hermes/build/bin/shermes"
    node benchmarks/static-hermes/run.mjs

The build script executes the native binary and verifies output before allowing a benchmark. Record OS/toolchain versions and logs. Local Dot executor had GCC but lacked CMake/Ninja/clang and reset during the download, so no successful native result is claimed yet. CI runner is required.

Compare exact source-built ReScript JS with the existing handwritten TS implementation after annotation erasure, and the actual emitted TypeScript stripped by Hermes's frontend. These are native **untyped** controls. Do not equate Hermes's Flow typed mode or `--transform-ts` with typed ReScript TS AOT. If TS stripping fails preserve diagnostics, do not rename other output as its result. The normal JS and physically erased same-body control are primary. No injection of Flow annotations or structural repair inside kernel.

Results are forthcoming; no comparative performance result until native correctness passes.
