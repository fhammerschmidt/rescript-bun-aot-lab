#!/usr/bin/env bash
set -euo pipefail
# Exact HEAD of the official static_h branch observed on 2026-12-22.
pin=d741d1a662e05318f610a23829ffffa97a700b6f
dest="${SHERMES_BUILD_ROOT:-$PWD/.toolchain/static-hermes}"
mkdir -p "$dest"
if [ ! -d "$dest/source/.git" ]; then
  git init "$dest/source"
  git -C "$dest/source" remote add origin https://github.com/meta/hermes.git
fi
git -C "$dest/source" fetch --depth 1 origin "$pin"
git -C "$dest/source" checkout --detach FETCH_HEAD
test "$(git -C "$dest/source" rev-parse HEAD)" = "$pin"
mkdir -p "$dest/receipt"
if [ "${SHERMES_PATCH_TYPED_PRELUDE:-0}" = "1" ]; then
  patch="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/typed-prelude-flow.patch"
  git -C "$dest/source" apply --check "$patch"
  git -C "$dest/source" apply "$patch"
  git -C "$dest/source" diff > "$dest/receipt/typed-prelude-local.diff"
  sha256sum "$patch" > "$dest/receipt/typed-prelude-patch-sha256.txt"
fi
{
  git -C "$dest/source" rev-parse HEAD
  cmake --version
  ninja --version
  clang --version
  clang++ --version
  uname -a
} > "$dest/receipt/toolchain.txt"
cmake -S "$dest/source" -B "$dest/build" -G Ninja -DCMAKE_BUILD_TYPE=Release \
  -DCMAKE_C_COMPILER=clang -DCMAKE_CXX_COMPILER=clang++ \
  -DHERMES_ENABLE_TEST_SUITE=OFF -DHERMES_ENABLE_NAPI=OFF
cmake --build "$dest/build" --target shermes-dep --parallel "${JOBS:-4}"
test -x "$dest/build/bin/shermes"
"$dest/build/bin/shermes" -version | tee "$dest/receipt/shermes-version.txt"
"$dest/build/bin/shermes" -help > "$dest/receipt/shermes-help.txt"
sha256sum "$dest/build/bin/shermes" > "$dest/receipt/shermes-sha256.txt"
printf '%s\n' 'print("static-hermes native smoke", 6 * 7);' > "$dest/receipt/smoke.js"
"$dest/build/bin/shermes" -O "$dest/receipt/smoke.js" -o "$dest/receipt/smoke"
file "$dest/receipt/smoke" > "$dest/receipt/smoke-file.txt"
"$dest/receipt/smoke" | tee "$dest/receipt/smoke.log"
grep -q 'static-hermes native smoke 42' "$dest/receipt/smoke.log"
