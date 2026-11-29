# Importing algorithms from Elements of Programming

The C++ importer reads the authors' [eop.h](https://elementsofprogramming.com/code/eop.h). The [official source archive](https://elementsofprogramming.com/code.html) also contains the original drivers, regression tests and measurement code. The importer keeps the copyright and permission notice in the draft directory's `NOTICE.md`.

```sh
npm run import:eop
npm run import:eop -- --source /path/to/eop.h --out /path/to/import
npm run import:eop -- --install
```

The default command writes `.eop-import/candidates/` with one `.cpp` per function name and a separate `__run.cpp`. The algorithm file preserves overloads in source order. `inventory.json` records the original chapter, line number, arity, verified book pages, and lab examples. The inventory covers the free functions the importer recognizes. Class members, operators, commented-out code and exercises supplied only as prose need a separate port.

The transformation converts Appendix B's concept and type-function notation into modern syntax, uses east const for reference parameters, moves the opening brace to the declaration, and translates a small set of contracts whose meaning can be preserved. The generated body follows the original. Unrecognized contracts remain comments. Some drafts still need C++ lab concepts, data structures, type functions or explicit dependencies.

To publish another batch, add demo inputs and expected results to [eop-lab-examples.mjs](../scripts/eop-lab-examples.mjs). Use an existing TypeScript example ID and verify its printed page in [eop-examples.json](../src/lab/eop-examples.json). Run the install command with a WebAssembly-capable Clang and `wasm-ld`. The importer builds the same checkpoints used by the C++ editor and checks the examples against the shared WebAssembly runtime before installing the source, `void run()` and prebuilt binary. It leaves already installed examples available for manual editing. After editing one, rebuild it with `npm run build:cpp-pilot -- example_name`.

The standalone lab and the interactive reader use the same C++ registry. References to EoP open the corresponding page in the reader. References to [From Mathematics to Generic Programming](https://www.fm2gp.com/downloads.html) point to the official chapter source. The FM2GP chapter headers and accompanying `.cpp` examples provide the source for a future batch.

### Reviewing the drafts in the reader

With the authors' edition of the PDF and `pypdf`, run `python scripts/index-eop-drafts.py path/to/eop.pdf` to update the draft page index. The script uses curated citations and looks for function declarations within the source chapter. A name found only at a call site is labeled as a mention. A draft without a page match opens at its chapter.

The reader includes the candidates by default. The standalone lab opens the same candidates when C++ is selected. Both display the algorithm and its `__run.cpp` together so they can be edited and compiled in the browser. The previous manually written C++ examples live in [src/lab/cpp](../src/lab/cpp) and can be opened with `impl=cpp&cpp=manual`. Save reviewed changes in the repository to publish them.

An `@include find_if_not.cpp` line loads another candidate before compilation. Includes can be nested and each dependency is inserted once. The default view keeps the directive and steps over the included routines. Select **Show and step into dependencies** before starting to see and debug their source. Contracts and operation counters run in both modes. **Edit** returns to the main source and its directives.

### Generating C++ examples from TypeScript

`npm run generate:eop-runs` previews which empty runs can be filled from the corresponding published `tao-js` examples. Pass `--write` after `--` to save the attempts in `review/eop/candidates`, or `--check` to audit existing runs again. Use `--only algorithm_name` to try one draft or `--tao-build /path/to/algorithms_extra.js` to use a specific library build.

The translator understands common demo patterns such as integer sequences, `rng`, structured bindings, and calls to the algorithm. It fixes the seed for generated inputs and keeps values available in the drawing. When Clang reports a missing function that exists in the EoP drafts, the generator adds an `@include` before retrying. A run is verified when the instrumented program reaches the algorithm and finishes. Partial translations preserve unsupported statements as comments and add a compiler diagnostic until they are adapted. The report at `.eop-import/run-report.json` records missing examples and translation, compilation, or execution failures.

## Follow-up for exercises and lemmas

Implement examples, exercises and lemmas that can be exercised with concrete inputs. Use the lab to inspect predicate applications, iterator operations and other counters. For timing exercises, build and run the benchmarks natively. Publish the hardware, OS, compiler and flags, input sizes, commands and measurement results with the written solutions so the runs can be reproduced.
