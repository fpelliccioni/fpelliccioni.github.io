#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
cxx=${CXX:-clang++}
if "$cxx" --target=wasm32 -std=c++26 -fsyntax-only -x c++ /dev/null >/dev/null 2>&1; then
  standard=c++26
elif "$cxx" --target=wasm32 -std=c++23 -fsyntax-only -x c++ /dev/null >/dev/null 2>&1; then
  standard=c++23
else
  printf '%s\n' 'The C++ pilot needs Clang with C++26 or C++23 support.' >&2
  exit 1
fi
printf 'Building the C++ pilot with -std=%s\n' "$standard"
wasm_linker=$(command -v "${WASM_LD:-wasm-ld}")
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
source=src/lab/cpp/find_if.cpp
"$cxx" --target=wasm32 "-std=$standard" -fsyntax-only \
  -include src/lab/cpp/visualizer.hpp \
  -Xclang -ast-dump=json -Xclang -ast-dump-filter=find_if \
  "$source" > "$scratch/ast.json"
node scripts/instrument-cpp-pilot.mjs "$source" "$scratch/ast.json" > "$scratch/find_if.generated.hpp"
demo=src/lab/cpp/find_if_demo.cpp
"$cxx" --target=wasm32 "-std=$standard" -fsyntax-only \
  -include src/lab/cpp/visualizer.hpp -include "$source" \
  -Xclang -ast-dump=json -Xclang -ast-dump-filter=run \
  "$demo" > "$scratch/demo-ast.json"
node scripts/instrument-cpp-pilot.mjs "$demo" "$scratch/demo-ast.json" "$source" > "$scratch/find_if_demo.generated.hpp"
"$cxx" --target=wasm32 "-std=$standard" -O0 -g -nostdlib -fno-exceptions \
  -fdebug-prefix-map="$(pwd)=." -fdebug-prefix-map="$scratch"=. \
  -fuse-ld="$wasm_linker" -Wl,--no-entry,--export=run_pilot,--export-memory \
  -I "$scratch" src/lab/cpp/find_if_runner.cpp -o src/lab/cpp/find_if.wasm
chmod 644 src/lab/cpp/find_if.wasm
