#!/usr/bin/env bash
set -euo pipefail
BUN="${BUN:-bun}"; test "$("$BUN" --revision)" = 1.5.0+9749a871a
out="${OUT:-$(mktemp -d)}"; mkdir -p "$out"; out="$(cd "$out" && pwd)"
cd "$out"
cat > int32.ts <<'TS'
import type { int32 } from "bun"
function wrap(x: int32, y: int32): int32 { return (x + y) | 0 }
const a: int32 = Number(process.argv[2]) | 0
const b: int32 = Number(process.argv[3]) | 0
console.log(wrap(a,b))
TS
sed '/^import type/d; s/: int32/: number/g' int32.ts > number.ts
sed 's/: number//g' number.ts > erased.ts
sed 's/return (x + y) | 0/return x + y/' number.ts > no-coercion.ts
sed 's/return (x + y) | 0/return x + y/' int32.ts > invalid.ts
for mode in int32 number erased no-coercion; do
  "$BUN" compile "$mode.ts" --aot-symbols --explain=json --outfile "$mode.bin" > "$mode.log" 2>&1
  grep '^{' "$mode.log" > "$mode.report.jsonl"
  nm -n "$mode.bin" | grep -F "$mode.ts" > "$mode.symbols.txt"
  while read -r address kind symbol; do
    objdump -d --no-show-raw-insn --disassemble="$symbol" "$mode.bin"
  done < "$mode.symbols.txt" > "$mode.asm.txt"
done
for pair in '2147483647 1' '-2147483648 -1' '-3 1' '1234 -112' '2147483648 0' '-2147483649 0'; do
  read -r a b <<< "$pair"; expected="$("$BUN" run number.ts "$a" "$b")"
  printf '%s -> %s; no coercion: %s\n' "$pair" "$expected" "$(./no-coercion.bin "$a" "$b")"
  for mode in int32 number erased; do
    test "$(./$mode.bin "$a" "$b")" = "$expected"
  done
done
if "$BUN" compile invalid.ts --outfile invalid.bin > invalid.log 2>&1; then
  echo "unexpected accepted uncoerced int32" >&2; exit 1
fi
grep TS100031 invalid.log
