#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .bin
case "$(uname -s):$(uname -m)" in
 Linux:x86_64) artifact=one-linux-x64; expected=972e2bd00ee3f8216d59009ffa6268550c414ab6b6ac566b5b10b19fafda2b4c ;;
 Linux:aarch64|Linux:arm64) artifact=one-linux-arm64; expected="" ;;
 Darwin:arm64) artifact=one-darwin-arm64; expected="" ;;
 *) exit 1 ;;
esac
url="https://r2.rnxsim.com/one-cli/3.19.1/$artifact"
curl -fL --retry 3 "$url" -o .bin/one
checksum="$(curl -fsSL --retry 3 "$url.sha256" | tr -d '[:space:]')"
if [[ -n "$expected" ]]; then [[ "$checksum" == "$expected" ]]; fi
if command -v sha256sum >/dev/null; then actual="$(sha256sum .bin/one | awk '{print $1}')"; else actual="$(shasum -a 256 .bin/one | awk '{print $1}')"; fi
[[ "$actual" == "$checksum" ]]
chmod +x .bin/one
[[ "$(.bin/one --version)" == "one v3.19.1" ]]
if [[ -f package-lock.json ]]; then npm ci; else npm install; fi
./node_modules/.bin/rescript build
