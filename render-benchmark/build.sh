#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
raylib_commit=02566453880e06bec97f5b8160fa6fe1e98397ca # v6.2
tools="$root/.toolchain/raylib"
mkdir -p "$tools/src" render-benchmark/build render-benchmark/results
curl -fsSL --retry 3 "https://github.com/raysan5/raylib/archive/$raylib_commit.tar.gz" -o "$tools/source.tgz"
sha256sum "$tools/source.tgz" > render-benchmark/results/raylib-source.sha256
tar -xzf "$tools/source.tgz" -C "$tools/src" --strip-components=1
cmake -S "$tools/src" -B "$tools/build" -DCMAKE_BUILD_TYPE=Release -DBUILD_EXAMPLES=OFF -DBUILD_SHARED_LIBS=OFF -DCMAKE_POSITION_INDEPENDENT_CODE=ON -DPLATFORM=Desktop
cmake --build "$tools/build" -j2
lib=$(find "$tools/build" -name libraylib.a -print -quit)
test -n "$lib"
node_include="$(dirname "$(dirname "$(readlink -f "$(command -v node)")")")/include/node"
test -f "$node_include/node_api.h"
BSC="$root/.toolchain/current/bin/bin/bsc.exe" node render-benchmark/generate.mjs
cd render-benchmark
flags=(-O3 -march=native -I"$tools/src/src")
libs=("$lib" -lGL -lX11 -lm -pthread -ldl -lrt)
cc "${flags[@]}" native.c renderer.c "${libs[@]}" -o build/native
cc "${flags[@]}" -fPIC -shared -I"$node_include" -DNODE_GYP_MODULE_NAME=renderer addon.c renderer.c "${libs[@]}" -o build/renderer.node
"$root/.toolchain/bun/package/bin/bun" compile driver.mjs --outfile build/bun-js-aot --explain=json > results/bun-js-build.log 2>&1 || { cat results/bun-js-build.log; exit 1; }
"$root/.toolchain/bun/package/bin/bun" compile driver-ts.mjs --outfile build/bun-ts-aot --explain=json > results/bun-ts-build.log 2>&1 || { cat results/bun-ts-build.log; exit 1; }
# Diagnostic only: packaged JIT control separates addon bundling from AOT.
"$root/.toolchain/bun/package/bin/bun" build --compile --no-aot driver.mjs --outfile build/bun-standalone-jit-control > results/bun-standalone-control-build.log 2>&1 || true
{
  echo "raylib=$raylib_commit"
  echo "rescript=$(node -p 'require("../benchmarks/current-compiler.json").commit')"
  echo "node=$(node --version)"
  echo "bun=$("$root/.toolchain/bun/package/bin/bun" --revision)"
  cc --version | head -1
  sha256sum generated/js/Scene.mjs generated/ts/Scene.mts build/native build/renderer.node build/bun-{js,ts}-aot
} > results/toolchain.txt
