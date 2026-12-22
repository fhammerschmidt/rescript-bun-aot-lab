#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
commit=$(node -p 'require("./benchmarks/current-compiler.json").commit')
[[ "$commit" =~ ^[0-9a-f]{40}$ ]]
pin=${commit:0:7}
root="$PWD/.toolchain/current"
mkdir -p "$root/bin" "$root/root"
# The preview can be published several minutes after a compile PR is pushed.
for attempt in $(seq 1 36); do
  if curl -fsSL --max-time 60 "https://pkg.pr.new/rescript@$pin" -o "$root/rescript.tgz" && curl -fsSL --max-time 120 "https://pkg.pr.new/@rescript/linux-x64@$pin" -o "$root/platform.tgz"; then break; fi
  if [[ "$attempt" == 36 ]]; then echo "Exact preview $commit unavailable" >&2; exit 1; fi
  sleep 20
done
tar -xzf "$root/rescript.tgz" -C "$root/root" --strip-components=1
tar -xzf "$root/platform.tgz" -C "$root/bin" --strip-components=1
node --input-type=module - "$root/root/package.json" "$pin" <<'JS'
import fs from 'node:fs'; import assert from 'node:assert/strict';
const p=JSON.parse(fs.readFileSync(process.argv[2])); const pin=process.argv[3];
assert(p.optionalDependencies['@rescript/linux-x64'].endsWith('@'+pin));
assert(p.dependencies['@rescript/runtime'].endsWith('@'+pin));
JS
BSC="$root/bin/bin/bsc.exe" node benchmarks/generate.mjs
bash benchmarks/check-ts.sh
node benchmarks/prepare-handwritten.mjs
sha256sum "$root/rescript.tgz" "$root/platform.tgz" > "$root/packages.sha256"
node --input-type=module - "$commit" <<'JS'
import fs from 'node:fs'; import {createHash} from 'node:crypto'; import os from 'node:os';
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
fs.writeFileSync('benchmarks/generated/receipt.json',JSON.stringify({commit:process.argv[2],protocol:JSON.parse(fs.readFileSync('benchmarks/current-compiler.json','utf8')).protocol??null,calibration:JSON.parse(fs.readFileSync('benchmarks/calibration.json','utf8')),calibrationSha256:hash('benchmarks/calibration.json'),runner:{runId:process.env.GITHUB_RUN_ID??null,job:process.env.GITHUB_JOB??null,attempt:process.env.GITHUB_RUN_ATTEMPT??null,cpu:os.cpus()[0]?.model,logical:os.cpus().length,os:os.platform(),arch:os.arch()},compiler:hash('.toolchain/current/bin/bin/bsc.exe'),rootPackage:hash('.toolchain/current/rescript.tgz'),platformPackage:hash('.toolchain/current/platform.tgz'),source:hash('benchmarks/Kernel.res'),js:hash('benchmarks/generated/js/Kernel.mjs'),ts:hash('benchmarks/generated/ts/Kernel.mts'),erased:hash('benchmarks/generated/ts-erased/Kernel.mts')},null,2)+'\n');
JS
