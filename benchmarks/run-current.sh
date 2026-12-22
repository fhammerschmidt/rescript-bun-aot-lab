#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
engine=${1:?engine required}
export BENCHMARK_CURRENT=1 JS_BASELINES=1
export RUNS="${RUNS:-$(node -p 'require("./benchmarks/calibration.json").sampleRuns')}"
export COMPILE_TRIALS="${COMPILE_TRIALS:-$(node -p 'require("./benchmarks/calibration.json").compileTrials')}"
out="${CURRENT_OUT:-$PWD/.work/current}"
mkdir -p "$out"
case "$engine" in
  bun)
    bash benchmarks/install-bun.sh "$PWD/.toolchain/bun"
    BUN="$PWD/.toolchain/bun/package/bin/bun" BENCH_OUT="$out" node benchmarks/run.mjs ;;
  node)
    NODE_OUT="$out" node benchmarks/node/run.mjs ;;
  porffor)
    sudo apt-get update
    sudo apt-get install -y clang-18 lld-18 time binutils
    PORF="$(bash benchmarks/porffor/install.sh "$PWD/.toolchain/porffor")" PORF_OUT="$out" PORF_CC='clang-18 -fuse-ld=lld-18' PORF_CXX='clang++-18 -fuse-ld=lld-18' node benchmarks/porffor/run.mjs ;;
  hermes)
    sudo apt-get update
    sudo apt-get install -y cmake ninja-build clang g++ time binutils
    bash benchmarks/static-hermes/build.sh
    SHERMES="$PWD/.toolchain/static-hermes/build/bin/shermes" SHERMES_OUT="$out" SHERMES_TYPED=1 node benchmarks/static-hermes/run.mjs ;;
  perry)
    PERRY="$(bash benchmarks/perry/install.sh "$PWD/.toolchain/perry")" PERRY_OUT="$out" PERRY_LLVM_CLANG=/usr/bin/clang-18 node benchmarks/perry/run.mjs ;;
  scriptc)
    SCRIPTC="$(bash benchmarks/scriptc/install.sh "$PWD/.toolchain/scriptc")" SCRIPTC_OUT="$out" node benchmarks/scriptc/run.mjs ;;
  tsn)
    if [[ ! -x "${TSN_TIME:-/usr/bin/time}" ]] || ! command -v cc >/dev/null || ! command -v strip >/dev/null || ! command -v readelf >/dev/null; then
      sudo apt-get update
      sudo apt-get install -y build-essential binutils time
    fi
    TSN="$(bash benchmarks/tsn/install.sh "$PWD/.toolchain/tsn")" TSN_OUT="$out" node benchmarks/tsn/run.mjs ;;
  *) echo "Unknown engine: $engine" >&2; exit 1 ;;
esac
