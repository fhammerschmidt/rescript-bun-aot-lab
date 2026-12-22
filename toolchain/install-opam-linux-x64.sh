#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${TOOLCHAIN_BIN:-$ROOT/.toolchain/bin}"
mkdir -p "$DEST"
curl -fsSL https://github.com/ocaml/opam/releases/download/2.6.1/opam-2.6.1-x86_64-linux -o "$DEST/opam"
echo "b533d393a6967150d6ef41cb3d71e147e93ecbabeb59e921aa412c0ae79ebe3d  $DEST/opam" | sha256sum --check
chmod +x "$DEST/opam"
printf 'Add this directory to PATH: %s\n' "$DEST"
