#!/usr/bin/env bash
set -euo pipefail
test "$(uname -s):$(uname -m)" = Linux:x86_64
dest="${1:-$PWD/.scriptc-toolchain}"
mkdir -p "$dest"; dest="$(cd "$dest" && pwd)"
url=https://github.com/vercel-labs/scriptc/releases/download/v0.6.0/scriptc-0.6.0-linux-x64-gnu.tar.gz
curl -fsSL --retry 2 "$url" -o "$dest/compiler.tgz"
echo "cc136a803a89bbec52a2816666a0bf0cdbe25cda1676ca89c7161b61fbc9458d  $dest/compiler.tgz" | sha256sum -c - >&2
tar -xzf "$dest/compiler.tgz" -C "$dest"
test "$("$dest/bin/scriptc" --version)" = 0.6.0
printf '%s\n' "$dest/bin/scriptc"
