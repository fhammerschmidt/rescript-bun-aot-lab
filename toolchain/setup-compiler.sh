#!/usr/bin/env bash
set -euo pipefail
# Build the bsc executable only; no build-system replacement.
# Requires curl, tar, C compiler, make, opam 2.6.1 and network access.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
W="${TOOLCHAIN_WORK:-$ROOT/.toolchain}"
SRC="$W/rescript"
PIN=d5158ff0ac33987b4d141c6ce06372b7b5807de8
test "$(opam --version)" = 2.6.1 || { echo "Expected opam 2.6.1" >&2; exit 1; }
mkdir -p "$W"
export OPAMROOT="$W/opam"
export OPAMYES=1
if [ ! -f "$SRC/.source-commit" ]; then
  mkdir -p "$SRC"
  curl -fsSL "https://codeload.github.com/rescript-lang/rescript/tar.gz/$PIN" | tar xz -C "$SRC" --strip-components=1
  echo "$PIN" > "$SRC/.source-commit"
fi
test "$(cat "$SRC/.source-commit")" = "$PIN"
if [ ! -f "$OPAMROOT/config" ]; then
  opam init --bare --no-setup -y ${OPAM_INIT_FLAGS:-} default https://opam.ocaml.org
fi
if ! opam switch list --short | grep -Fxq 5.5.2; then
  opam switch create 5.5.2 ocaml-base-compiler.5.5.2
fi
opam install --switch 5.5.2 dune.3.25.0 ppxlib.0.39.0 ppx_deriving.6.2.0 ppx_gen_rec.2.0.0 wtf8.1.0.2 yojson.3.0.0 cppo.1.8.0 ocaml-compiler-libs.v0.17.0 "ocamlfind.1.9.9~preview" ppx_derivers.1.2.1 sexplib0.v0.17.0
(
  cd "$SRC"
  opam exec --switch 5.5.2 -- dune build --profile release compiler/bsc/rescript_compiler_main.exe
)
opam list --switch 5.5.2 --installed --columns=name,version > "$W/opam-packages.txt"
printf '%s\n' "$SRC/_build/default/compiler/bsc/rescript_compiler_main.exe"
