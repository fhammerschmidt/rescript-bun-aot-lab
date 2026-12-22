#!/usr/bin/env bash
# scriptc produces native objects; this is only a same-host link driver.
set -euo pipefail
test "$(uname -s):$(uname -m)" = Linux:x86_64
args=()
while (($#)); do
 if [[ "$1" == -target ]]; then
   test "$2" = x86_64-unknown-linux-gnu; shift 2
 else args+=("$1"); shift; fi
done
exec /usr/bin/cc "${args[@]}"
