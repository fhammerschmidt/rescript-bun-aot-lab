#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ONE="$(realpath "${ONE:-.bin/one}")"
"$ONE" check
"$ONE" build
node --input-type=module - <<'JS'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const html=fs.readFileSync('dist/assets/index.html','utf8')
for (const part of ["ReScript + One","Spring 0","Drag me: 0","Reset"]) assert(html.includes(part), part)
console.log("SSR checks passed")
JS
BUN_BE_BUN=1 "$ONE" scripts/graph-probe.mjs
for mode in ts js; do
 (cd ".one/graph-$mode"
  BUN_BE_BUN=1 "$ONE" compile --no-compile-runtime --outfile output.aot entry.ts
  value="$(BUN_BE_BUN=1 "$ONE" --aot-program-file=output.aot 13)"
  [[ "$value" == "169" ]]
  BUN_BE_BUN=1 "$ONE" compile --no-compile-runtime --explain=guards-json --outfile guards.aot entry.ts > guards.log 2>&1
  BUN_BE_BUN=1 "$ONE" compile --no-compile-runtime --explain=json --outfile explained.aot entry.ts > explain.log 2>&1)
done
