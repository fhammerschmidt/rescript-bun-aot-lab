#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
commit=$(node -p 'require("./benchmarks/current-compiler.json").commit')
[[ "$commit" =~ ^[0-9a-f]{40}$ ]]
pin=${commit:0:7}
root="$PWD/.toolchain/current"
packages="$root/node_modules"
mkdir -p "$packages/rescript" "$packages/@rescript/linux-x64" "$packages/@rescript/runtime"
# The preview can be published several minutes after a compile PR is pushed.
for attempt in $(seq 1 36); do
  if curl -fsSL --max-time 60 "https://pkg.pr.new/rescript@$pin" -o "$root/rescript.tgz" &&
    curl -fsSL --max-time 120 "https://pkg.pr.new/@rescript/linux-x64@$pin" -o "$root/platform.tgz" &&
    curl -fsSL --max-time 120 "https://pkg.pr.new/@rescript/runtime@$pin" -o "$root/runtime.tgz"; then break; fi
  if [[ "$attempt" == 36 ]]; then echo "Exact preview $commit unavailable" >&2; exit 1; fi
  sleep 20
done
# Extract the exact three npm packages without running installation hooks.
# The resulting node_modules layout is the same one used by the normal CLI.
tar -xzf "$root/rescript.tgz" -C "$packages/rescript" --strip-components=1
tar -xzf "$root/platform.tgz" -C "$packages/@rescript/linux-x64" --strip-components=1
tar -xzf "$root/runtime.tgz" -C "$packages/@rescript/runtime" --strip-components=1
node --input-type=module - "$packages" "$pin" <<'JS'
import fs from 'node:fs'; import assert from 'node:assert/strict'; import path from 'node:path';
const root=process.argv[2],pin=process.argv[3],pkg=name=>JSON.parse(fs.readFileSync(path.join(root,name,'package.json'),'utf8'));
const p=pkg('rescript');
assert(p.optionalDependencies['@rescript/linux-x64'].endsWith('@'+pin));
assert(p.dependencies['@rescript/runtime'].endsWith('@'+pin));
assert.equal(pkg('@rescript/linux-x64').version,p.version);
assert.equal(pkg('@rescript/runtime').version,p.version);
JS
# Let both the real project builder and engine-specific staged copies resolve
# the exact runtime. Refuse to overwrite an unrelated local node_modules.
if [[ -e "$PWD/node_modules" || -L "$PWD/node_modules" ]]; then
  [[ "$(realpath "$PWD/node_modules")" == "$(realpath "$packages")" ]] || { echo "Existing node_modules differs from pinned preview layout" >&2; exit 1; }
else
  ln -s "$packages" "$PWD/node_modules"
fi
RESCRIPT_CLI="$packages/rescript/cli/rescript.js" node benchmarks/generate.mjs
bash benchmarks/check-ts.sh
node benchmarks/prepare-handwritten.mjs
sha256sum "$root/rescript.tgz" "$root/platform.tgz" "$root/runtime.tgz" > "$root/packages.sha256"
node --input-type=module - "$commit" <<'JS'
import fs from 'node:fs'; import {createHash} from 'node:crypto'; import os from 'node:os';
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const root='.toolchain/current';
const projectConfigs=Object.fromEntries(read('benchmarks/generated/emission.json').map(t=>[t.kind,t.config]));
fs.writeFileSync('benchmarks/generated/receipt.json',JSON.stringify({commit:process.argv[2],protocol:read('benchmarks/current-compiler.json').protocol??null,buildMode:'rescript-build-stdlib',runtimePackage:hash(root+'/runtime.tgz'),runtimeVersion:read(root+'/node_modules/@rescript/runtime/package.json').version,projectConfigs,calibration:read('benchmarks/calibration.json'),calibrationSha256:hash('benchmarks/calibration.json'),runner:{runId:process.env.GITHUB_RUN_ID??null,job:process.env.GITHUB_JOB??null,attempt:process.env.GITHUB_RUN_ATTEMPT??null,cpu:os.cpus()[0]?.model,logical:os.cpus().length,os:os.platform(),arch:os.arch()},compiler:hash(root+'/node_modules/@rescript/linux-x64/bin/bsc.exe'),rootPackage:hash(root+'/rescript.tgz'),platformPackage:hash(root+'/platform.tgz'),source:hash('benchmarks/Kernel.res'),js:hash('benchmarks/generated/js/Kernel.mjs'),ts:hash('benchmarks/generated/ts/Kernel.mts'),erased:hash('benchmarks/generated/ts-erased/Kernel.mts')},null,2)+'\n');
JS
