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
if [ "$#" -eq 0 ]; then
  set -- find find_not find_if find_if_not
fi
for name in "$@"; do
  source="src/lab/cpp/$name.cpp"
  demo="src/lab/cpp/${name}_demo.cpp"
  generated="$scratch/$name"
  mkdir "$generated"
  {
    cat "$source"
    printf '\n'
    cat "$demo"
  } > "$generated/editor.cpp"
  node scripts/instrument-cpp-pilot.mjs "$name" "$generated/editor.cpp" > "$generated/normalized.cpp"
  "$cxx" --target=wasm32 "-std=$standard" -fsyntax-only \
    -include src/lab/cpp/stdlib.hpp \
    -Xclang -ast-dump=json "$generated/normalized.cpp" > "$generated/ast.json"
  node scripts/instrument-cpp-pilot.mjs "$name" "$generated/editor.cpp" "$generated/ast.json" > "$generated/instrumented.cpp"
  "$cxx" --target=wasm32 "-std=$standard" -O0 -g -nostdlib -fno-exceptions \
    -fdebug-prefix-map="$(pwd)=." -fdebug-prefix-map="$scratch"=. \
    -fuse-ld="$wasm_linker" -Wl,--no-entry,--export=run_pilot,--export-memory \
    -include src/lab/cpp/stdlib.hpp "$generated/instrumented.cpp" -o "src/lab/cpp/$name.wasm"
  chmod 644 "src/lab/cpp/$name.wasm"
done
