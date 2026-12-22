#!/usr/bin/env bash
set -euo pipefail
dest="$(realpath -m "${1:?install destination required}")"
mkdir -p "$dest"
v=0.5.3
url="https://github.com/typenoon/tsn/releases/download/v$v/tsn-linux-x86_64.tar.gz"
archive="$dest/tsn.tgz"
bin="$dest/tsn-v$v-linux-x86_64/bin/tsn"
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo "Pinned TSN archive requires Linux x86_64" >&2; exit 1; }
if [[ ! -f "$archive" ]]; then
  curl -fsSL --retry 3 --max-time 180 "$url" -o "$archive"
fi
echo "2c6b52e3333a7063e40a9f6648d766ebee89646fc684ad1f3de59299f8033844  $archive" | sha256sum -c >&2
tar -xzf "$archive" -C "$dest"
echo "0f0455d3f79e058ca716fc827a1d96d5de4026eea1f31608578c997929da5cf2  $bin" | sha256sum -c >&2
test "$(TSN_NO_TELEMETRY=1 DO_NOT_TRACK=1 "$bin" --version)" = "tsn $v"
printf '%s\n' "$bin"
