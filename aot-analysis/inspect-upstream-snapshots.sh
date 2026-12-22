#!/usr/bin/env bash
# Supplemental actual compiler-checked emission snapshots from PR d5158ff.
set -euo pipefail
BUN="${BUN:-bun}"; test "$("$BUN" --revision)" = 1.5.0+9749a871a
out="${OUT:-$(mktemp -d)}"; mkdir -p "$out"; out="$(cd "$out" && pwd)"
for mode in typed erased; do
  dir="$out/$mode"; mkdir -p "$dir"
  for name in Arith Rec Shape Expr; do
    if [[ -n "${RESCRIPT_SOURCE:-}" ]]; then
      cp "$RESCRIPT_SOURCE/tests/build_tests/emit_ts/src/$name.res.ts" "$dir/$name.res.ts"
    else
      curl -fsSL "https://raw.githubusercontent.com/rescript-lang/rescript/d5158ff0ac33987b4d141c6ce06372b7b5807de8/tests/build_tests/emit_ts/src/$name.res.ts" > "$dir/$name.res.ts"
    fi
    if [[ "$mode" == erased ]]; then
      node --input-type=module -e 'import { readFileSync, writeFileSync } from "node:fs"; import { stripTypeScriptTypes } from "node:module"; const f=process.argv[1];writeFileSync(f,stripTypeScriptTypes(readFileSync(f,"utf8"),{mode:"strip"}))' "$dir/$name.res.ts"
    fi
  done
  cat > "$dir/main.mjs" <<'ENTRY'
import * as Arith from './Arith.res.ts';
import * as Rec from './Rec.res.ts';
import * as Shape from './Shape.res.ts';
import * as Expr from './Expr.res.ts';
const n = Number(process.argv[2] || 99);
let total=0, area=0, count=0, arith=0;
for(let i=0;i<n;i++) {
  total += Rec.norm1(Rec.moveX(Rec.make(i, -i), 2));
  area += Shape.area(i%2 === 0 ? {TAG:"Rect",_0:i,_1:2} : {TAG:"Circle",_0:i});
  count += Expr.size({TAG:"Bin", _0:"Add", _1:{TAG:"Lit",_0:i}, _2:{TAG:"Neg",_0:{TAG:"Var",_0:"x"}}});
  arith += Arith.add(i,1) + Arith.scale(i,.25) + Arith.mean(i,2);
}
console.log(JSON.stringify({total,area,count,arith}));
ENTRY
  (
    cd "$dir"
    "$BUN" compile main.mjs --aot-out=program.ir --aot-symbols --explain=json --outfile program > report.log 2>&1
    grep '^{' report.log > report.jsonl
    "$BUN" compile main.mjs --explain=guards-json --outfile guards > guards.log 2>&1
    grep '^{' guards.log > guards.jsonl || true
    ./program 99 > checksum.json
    test "$(cat checksum.json)" = "$("$BUN" run main.mjs 99)"
    nm -n program | grep -E ' (t|T) .*\.res\.ts' > symbols.txt || true
    while read -r address kind symbol; do
      objdump -d --no-show-raw-insn --disassemble="$symbol" program
    done < symbols.txt > kernel.asm.txt
    wc -c program.ir > ir-size.txt
  )
done
cmp "$out/typed/checksum.json" "$out/erased/checksum.json"
echo "Verified checksums across exact snapshot typed + erased; results in $out"
