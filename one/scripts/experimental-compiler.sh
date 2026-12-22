#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
BSC="$(realpath "${1:?pass exact PR #9211 bsc executable}")"
ONE="$(realpath "${ONE:-.bin/one}")"
mkdir -p .one/typed-probe
cp experiments/OneTypedProbe.res .one/typed-probe/
cd .one/typed-probe
"$BSC" -nostdlib -nopervasives -bs-project-root "$PWD" -bs-package-name one-typed-probe -bs-package-output esmodule:. -bs-emit-ts OneTypedProbe.res
FILE="$(find . -maxdepth 1 -name 'OneTypedProbe*.ts' ! -name '*.d.ts' -print -quit)"
[[ -n "$FILE" ]] || { echo "No executable TS implementation emitted"; exit 1; }
mkdir -p "$ROOT/.one/typed-app/routes" "$ROOT/.one/typed-app/src"
cp "$FILE" "$ROOT/.one/typed-app/src/"
cp "$ROOT/one.config.ts" "$ROOT/.one/typed-app/"
ln -sfn "$ROOT/node_modules" "$ROOT/.one/typed-app/node_modules"
printf 'export { make as default } from "../src/%s"\n' "$(basename "$FILE")" > "$ROOT/.one/typed-app/routes/index.tsx"
cd "$ROOT/.one/typed-app"
status=0
"$ONE" check || status=$?
"$ONE" build || status=$?
exit "$status"
