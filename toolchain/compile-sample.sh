#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BSC="${BSC:-$ROOT/.toolchain/rescript/_build/default/compiler/bsc/rescript_compiler_main.exe}"
for mode in js ts; do
  dir="$ROOT/toolchain/sample/$mode"
  mkdir -p "$dir"
  cp "$ROOT/toolchain/sample/Sample.res" "$dir/Sample.res"
  flags=()
  [ "$mode" != ts ] || flags+=(-bs-emit-ts)
  (
    cd "$dir"
    "$BSC" -nostdlib -nopervasives "${flags[@]}" -bs-project-root "$dir" -bs-package-name sample -bs-package-output esmodule:.:.mjs -o "$dir/Sample.cmj" "$dir/Sample.res"
  )
done
