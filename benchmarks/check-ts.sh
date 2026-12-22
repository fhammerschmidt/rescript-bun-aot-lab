#!/usr/bin/env bash
# Fast independent strict check of the emitted implementation (not the AOT engine's checker).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec npm exec --yes --package=typescript@7.1.2 -- tsc \
  --strict --module esnext --target es2022 --noEmit --pretty false \
  "${1:-$here/generated/ts/Kernel.mts}"
