#!/usr/bin/env bash
set -euo pipefail
dest="${1:?install destination required}"
mkdir -p "$dest"
v=0.5.1665
url="https://registry.npmjs.org/@perryts/perry-linux-x64/-/perry-linux-x64-$v.tgz"
curl -fsSL "$url" -o "$dest/host.tgz"
echo "f11e0988de98ce361a11dce13747a471cf3bbfcd  $dest/host.tgz" | sha1sum -c >&2
test "$(openssl dgst -sha512 -binary "$dest/host.tgz" | openssl base64 -A)" = 'klWx99yntaWD35yfF8/mHw5Idmf0f+L8/FZj3HfjAbNd5MvnW/Zg3ywo2yd+GU61o9Bg8hbzDSoXi5vO8k5/kw=='
tar -xzf "$dest/host.tgz" -C "$dest"
find "$dest/package" -type f -name perry -perm /111 | head -1
