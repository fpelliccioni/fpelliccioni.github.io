#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
wasm_linker=$(command -v "${WASM_LD:-wasm-ld}")
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
source=src/lab/cpp/find_if.cpp
"${CXX:-clang++}" --target=wasm32 -std=c++20 -fsyntax-only \
  -include src/lab/cpp/visualizer.hpp \
  -Xclang -ast-dump=json -Xclang -ast-dump-filter=find_if \
  "$source" > "$scratch/ast.json"
node scripts/instrument-cpp-pilot.mjs "$source" "$scratch/ast.json" > "$scratch/find_if.generated.hpp"
demo=src/lab/cpp/find_if_demo.cpp
"${CXX:-clang++}" --target=wasm32 -std=c++20 -fsyntax-only   -include src/lab/cpp/visualizer.hpp -include "$source"   -Xclang -ast-dump=json -Xclang -ast-dump-filter=first_even_index   "$demo" > "$scratch/demo-ast.json"
node scripts/instrument-cpp-pilot.mjs "$demo" "$scratch/demo-ast.json" "$source" > "$scratch/find_if_demo.generated.hpp"
"${CXX:-clang++}" --target=wasm32 -std=c++20 -O0 -g -nostdlib -fno-exceptions \
  -fdebug-prefix-map="$(pwd)=." -fdebug-prefix-map="$scratch"=. \
  -fuse-ld="$wasm_linker" -Wl,--no-entry,--export=run,--export-memory \
  -I "$scratch" src/lab/cpp/find_if_runner.cpp -o src/lab/cpp/find_if.wasm
chmod 644 src/lab/cpp/find_if.wasm
