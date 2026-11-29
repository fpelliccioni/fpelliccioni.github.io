# Importing algorithms from Elements of Programming

The C++ importer reads the authors' [eop.h](https://elementsofprogramming.com/code/eop.h). The [official source archive](https://elementsofprogramming.com/code.html) also contains the original drivers, regression tests and measurement code. This importer uses the algorithm header as the source of definitions and keeps its copyright notice on the generated source.

```sh
npm run import:eop
npm run import:eop -- --source /path/to/eop.h --out /path/to/import
npm run import:eop -- --install
```

The default command writes `.eop-import/candidates/` with one C++ draft per function name and preserves the overloads in source order. `inventory.json` records the original chapter, line number, arity, verified book pages, and lab examples. The inventory covers the free functions the importer recognizes. Class members, operators, commented-out code and exercises supplied only as prose need a separate port.

The transformation converts Appendix B's concept and type-function notation into modern syntax, uses east const for reference parameters, moves the opening brace to the declaration, and translates a small set of contracts whose meaning can be preserved. The generated body follows the original. Unrecognized contracts remain comments. Some drafts still need C++ lab concepts, data structures, type functions or explicit dependencies.

To publish another batch, add demo inputs and expected results to [eop-lab-examples.mjs](../scripts/eop-lab-examples.mjs). Use an existing TypeScript example ID and verify its printed page in [eop-examples.json](../src/lab/eop-examples.json). Run the install command with a WebAssembly-capable Clang and `wasm-ld`. The importer builds the same checkpoints used by the C++ editor and checks the examples against the shared WebAssembly runtime before installing the source, `void run()` and prebuilt binary. It leaves already installed examples available for manual editing. After editing one, rebuild it with `npm run build:cpp-pilot -- example_name`.

The standalone lab and the interactive reader use the same C++ registry. References to EoP open the corresponding page in the reader. References to [From Mathematics to Generic Programming](https://www.fm2gp.com/downloads.html) point to the official chapter source. The FM2GP chapter headers and accompanying `.cpp` examples provide the source for a future batch.

### Reviewing the drafts in the reader

With the authors' edition of the PDF and `pypdf`, run `python scripts/index-eop-drafts.py path/to/eop.pdf` to update the draft page index. The script uses curated citations and looks for function declarations within the source chapter. A name found only at a call site is labeled as a mention. A draft without a page match opens at its chapter.

Turn on **Show C++ drafts** in the reader's algorithm search to browse the generated sources. Each draft from [review/eop](../review/eop) has a `run()` that can be edited in the lab. Drafts without a verified example have an empty body. Start compiles the source as displayed and reports compiler errors for drafts that still need adaptation. Save reviewed changes in the repository to publish them.

### Generating C++ examples from TypeScript

`npm run generate:eop-runs` previews which empty runs can be filled from the corresponding published `tao-js` examples. Pass `--write` after `--` to save the verified runs in `review/eop/candidates`. Use `--only algorithm_name` to try one draft or `--tao-build /path/to/algorithms_extra.js` to use a specific library build.

The translator understands common demo patterns such as integer sequences, `rng`, structured bindings, and calls to the algorithm. It fixes the seed for generated inputs and keeps values available in the drawing. When Clang reports a missing function that exists in the EoP drafts, the generator includes that definition before retrying. It runs the instrumented WebAssembly and saves the example only if execution reaches the algorithm and finishes. Existing runs are preserved. The report at `.eop-import/run-report.json` records unmatched examples and translation, compilation, or execution failures.

## Follow-up for exercises and lemmas

Implement examples, exercises and lemmas that can be exercised with concrete inputs. Use the lab to inspect predicate applications, iterator operations and other counters. For timing exercises, build and run the benchmarks natively. Publish the hardware, OS, compiler and flags, input sizes, commands and measurement results with the written solutions so the runs can be reproduced.
