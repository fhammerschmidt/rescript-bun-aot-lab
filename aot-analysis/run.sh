#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
BUN="${BUN:-bun}"
test "$("$BUN" --revision)" = 1.5.0+9749a871a
out="${OUT:-$(mktemp -d)}"; mkdir -p "$out"; out="$(cd "$out" && pwd)"
for name in mixed local arithmetic calls; do
  sed -E '/^type Row =/d; s/: \(x: number, y: number\) => number//g; s/: Row\[\]//g; s/: Row//g; s/: number//g' "$name.ts" > "$out/$name.erased.ts"
  cp "$out/$name.erased.ts" "$out/$name.erased.js"
  cp "$name.ts" "$out/$name.typed.ts"
  expected="$("$BUN" run "$out/$name.typed.ts" 99)"
  for mode in typed.ts erased.ts erased.js; do
    file="$out/$name.$mode"
    "$BUN" compile "$file" --aot-out="$file.ir" --aot-symbols --outfile "$file.bin" --explain=json > "$file.report.log" 2>&1
    grep '^{' "$file.report.log" | sed "s|$out/||g" > "$file.report.jsonl"
    "$BUN" compile "$file" --outfile "$file.guard.bin" --explain=guards-json > "$file.guards.log" 2>&1
    grep '^{' "$file.guards.log" | sed "s|$out/||g" > "$file.guards.jsonl" || true
    (cd "$out"; nm -n "$name.$mode.bin" | grep -F "$name.$mode" > "$name.$mode.symbols.txt"
      while read -r address kind symbol; do
        objdump -d --no-show-raw-insn --disassemble="$symbol" "$name.$mode.bin"
      done < "$name.$mode.symbols.txt" > "$name.$mode.asm.txt")
    actual="$("$file.bin" 99)"
    test "$actual" = "$expected"
    printf "%s:%s:%s\n" "$name" "$mode" "$actual"
  done
  if [[ "$name" == arithmetic ]]; then
    for mode in typed.ts erased.ts erased.js; do
      test "$("$out/$name.$mode.bin" 99 '"3"')" = "$("$BUN" run "$name.ts" 99 '"3"')"
    done
  fi
done
"$BUN" compile "$out/mixed.typed.ts" --aot-erase-types --outfile "$out/flag.bin" --explain=json > "$out/flag.log" 2>&1
grep '^{' "$out/flag.log" | sed "s|$out/||g" > "$out/flag.report.jsonl"
test "$("$out/flag.bin" 99)" = "$("$BUN" run "$out/mixed.typed.ts" 99)"
