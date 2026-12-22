#!/usr/bin/env bash
set -euo pipefail
test "$(uname -s):$(uname -m)" = Linux:x86_64
dest="${1:-$PWD/.bun-aot-toolchain}"; mkdir -p "$dest"; dest="$(cd "$dest" && pwd)"
curl -fSL https://registry.npmjs.org/@oven/bun-linux-x64/-/bun-linux-x64-1.5.0.tgz -o "$dest/bun.tgz"
echo "ad27ca7de655a39872dbc6827bb41cd1bdc321eeeacb6d84861d28908784f7b6  $dest/bun.tgz" | sha256sum -c -
tar -xzf "$dest/bun.tgz" -C "$dest"
test "$("$dest/package/bin/bun" --revision)" = 1.5.0+9749a871a
echo "$dest/package/bin/bun"
