#!/usr/bin/env bash
set -euo pipefail
test "$(uname -s):$(uname -m)" = Linux:x86_64
dest="${1:-$PWD/.porffor-toolchain}"
mkdir -p "$dest"; dest="$(cd "$dest" && pwd)"
url=https://github.com/CanadaHonk/porffor/releases/download/alpha-28/porffor-linux-x64.tar.gz
curl -fsSL --retry 2 "$url" -o "$dest/porffor-linux-x64.tar.gz"
echo "4b429fc89d37c2b084abde58296c180d8b9fbe9c3959adaa37c4b97d53934dad  $dest/porffor-linux-x64.tar.gz" | sha256sum -c - >&2
sha256sum "$dest/porffor-linux-x64.tar.gz" > "$dest/asset.sha256"
tar -xzf "$dest/porffor-linux-x64.tar.gz" -C "$dest"
v="$("$dest/porf" --version)"
printf '%s\n' "$v" > "$dest/version.txt"
if ! grep -Eq 'alpha[ -]?28|728a70c' "$dest/version.txt"; then
  echo "Expected alpha-28, got $v" >&2; exit 1
fi
printf '%s\n' "$dest/porf"
