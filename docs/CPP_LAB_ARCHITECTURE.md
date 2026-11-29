# C++ Lab Architecture / Arquitectura del lab de C++

[English](#english) · [Español](#español)

```mermaid
flowchart LR
    subgraph Browser["Browser / Navegador"]
        Editor["C++ editor"] -->|Start| Worker["Web Worker"]
        Worker --> Clang["Clang + LLD (Wasm)"]
        Clang -->|AST| Probes["Instrumentation / Instrumentación"]
        Probes -->|C++ + checks| Clang
        Clang -->|output.wasm| Run["WebAssembly + JSPI"]
        Run -->|source spans + events| Lab["Lab visualization / Visualización"]
        Lab -->|Next| Run
    end
```

## English

### Entry points and compilation

The pilot covers linear searches, range quantifiers, and predicate counts for bounded and counted ranges, as well as `for_each`. The editor combines the algorithm, any visible dependencies, and a separate `void run()` example. The editor opens at the selected algorithm. Both are editable in the standalone lab and in _Elements of Programming_ (EoP). The book embeds the same lab in an iframe and synchronizes the selected example with the reader while preserving the language preference across pages. [Lab entry point](../public/assets/js/algorithms/lab.js) · [EoP reader](../src/lab/eop-reader.ts)

**Start** compares the editor contents with the original example. The original uses its bundled WebAssembly module. Edited code goes to a Web Worker for compilation. The standalone URL option `compile=browser` forces this second path even with the original source. The site serves the compiler as static assets, and the worker loads it on demand (about 100 MB). The worker gives Clang the source and the lab headers through an in-memory filesystem. Editing, compilation, and execution of the edited program all happen in the browser. [Browser lab](https://componentsprogramming.com/algorithms/?snippet=find_if&impl=cpp) · [Worker](../src/lab/cpp-browser-worker.js) · [YoWASP Clang](https://github.com/YoWASP/clang/blob/develop/npmjs/README.md)

The worker uses **Clang and LLD built for WebAssembly** from `@yowasp/clang`. It targets `wasm32-wasip1` in C++26 mode and links against the bundled libc++. A precompiled header supplies `<array>`, `<vector>`, `<string>`, `<string_view>`, `<algorithm>`, `<numeric>`, `<utility>`, `<tuple>`, and `<cmath>` with `using namespace std;`. The editor shows the example source. Precompiling the shared header keeps the library declarations out of the JSON AST dump for the editor. The worker then processes the user code in two passes.

1. Extract the lab's contract clauses and replace them with whitespace in a temporary copy. This preserves line breaks and editor character offsets. Run Clang in syntax-only mode to get a JSON abstract syntax tree (AST).
2. Use the AST to add checkpoints, visualizer calls, and the contract checks to that copy. Convert Clang's UTF-8 byte offsets to the editor's UTF-16 offsets so each checkpoint can highlight the original source. Compile and link the generated C++ into `output.wasm`. The module exports its memory, `_initialize()` for WASI reactor initialization, and `run_pilot()`, a wrapper that calls the user's `run()`. [Source instrumentation](../src/lab/cpp-browser-instrumentation.js) · [Compiler flags and linking](../src/lab/cpp-browser-worker.js)

### Execution and visualization

**Start** prepares the module and **Next** begins or resumes its execution. The edited program runs inside the worker using the browser's WebAssembly engine. The lab wraps `run_pilot()` with `WebAssembly.promising` and the imported checkpoint with `WebAssembly.Suspending`. At a checkpoint, the worker returns a pending promise and sends the source span and accumulated events to the UI. The next click resolves that promise and resumes the same execution. The checkpoints are generated around declarations, branch and loop conditions, executed statements, returns, and statements in `run()`. A quantifier can step into a search that appears in the same editor. [Browser runtime](../src/lab/cpp-browser-worker.js) · [JSPI](https://v8.dev/blog/jspi)

The C++ lab headers implement the iterator and predicate hooks and supply `rng` and `even`. Each checkpoint takes a snapshot of the active function's parameters and initialized locals visible on that line. The snapshot handles scalars, integer arrays and vectors, lab iterators, and counted-search result members. `rng` produces lab iterators for C arrays, `std::array<int, N>`, and `std::vector<int>`. A local enters the drawing after its declaration runs and leaves when its block ends. A nested declaration with the same name takes precedence while it is in scope. The shared renderer also draws each sequence reached by a visible iterator, with its original name and copy action, even when its declaration is outside the current scope. On completion the final snapshot shows the example just before `run()` exits. Iterator comparisons, reads, advances, and predicate calls reach the operation log separately. The edited and prebuilt paths share the same WebAssembly runtime and visualization adapter. The prebuilt path pauses on the main thread. [Lab headers](../src/lab/cpp/) · [WebAssembly runtime](../src/lab/cpp-runtime.js) · [Visualization adapter](../src/lab/cpp-pilot.js)

### Contracts

The pilot recognizes `pre(expression)`, `post(expression)`, and `post(result: expression)` after an instrumented function's parameter list. The lab also supports one by-value entry capture per postcondition with `post [name = expression] (result: condition)` or a parameter copy with `post [name] (condition)`. This syntax follows the P3098 proposal. Preconditions run first, then captures are evaluated silently before the body advances any iterator. When postconditions exist, the generated code evaluates the return expression once, binds the result, checks the clauses, and returns that value. Each check receives const references to the parameters and, when named, the result. [Contract instrumentation](../src/lab/cpp-browser-instrumentation.js) · [P3098](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2024/p3098r1.pdf)

```cpp
template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
I find_if(I f, I l, P const p)
    pre(readable_bounded_range(f, l))
    post [first = f] (r: readable_bounded_range(first, r) && readable_bounded_range(r, l)
        && (r == l || p(source(r)))
        && contracts::all_of(first, r, [&](auto const& v) { return !p(v); }))
{
    while (f != l && !p(source(f)))
        f = successor(f);
    return f;
}
```

A readable empty range is valid and the search returns its end iterator. Use `pre(false)` to exercise the failure path. While evaluating a clause, the shared runtime skips checkpoints and visualizer events, keeping that work out of the lab's statistics, operation log, and output. On failure it reports the kind, line, and source span so the UI can stop and highlight the clause. Contract expressions are expected to be pure. Const bindings and event suppression do not roll back arbitrary C++ side effects. [Contract helper](../src/lab/cpp/visualizer.hpp) · [Worker runtime](../src/lab/cpp-browser-worker.js)

The current instrumentation supports local declarations, a traversal loop, and a final `return`, as well as short functions that delegate to another algorithm. The stock search, quantifier, and count demos declare `data` and store the algorithm's return value in `result`. Edited examples can choose their own variable names. Bounded search contracts verify the range, the returned position, and the preceding values. A counted search returns an iterator and the number of elements remaining, including the match when found. Its contracts check that the returned position matches the number of advances implied by the remaining count. The quantifiers check the range on entry. Their implementations determine the boolean in one pass. Count contracts check that the result is between zero and the number of input elements. On the lab's array iterators, the range length is a constant-time pointer difference, so the check calls neither the predicate nor a second traversal. For `for_each`, the range precondition is executable. The ordered effects of an arbitrary procedure are specified in prose. The example and its test check the accumulated state directly. The lab currently translates the clauses into C++ checks. Native C++26 Contracts require a browser build of Clang that implements them. Stepping and variable display are limited to the checkpoints and data exposed by the pilot. [Source instrumentation](../src/lab/cpp-browser-instrumentation.js)

### Build and verification

- `npm run build` packages the committed Wasm examples, the browser compiler assets, and the worker. The site build fingerprints the worker URL used by the lab. [Asset build](../scripts/build-quickjs.mjs) · [Asset versioning](../scripts/version-lab-assets.mjs)
- `npm run build:cpp-pilot` regenerates the prebuilt examples with a local WebAssembly-capable Clang and `wasm-ld`. Set `CXX` and `WASM_LD` to select the tools. The script prefers the C++26 language mode and falls back to C++23. [Prebuilt examples](../scripts/build-cpp-pilot.sh)
- Run the site with `npm run dev`, then run `LAB_BROWSER_URL=http://127.0.0.1:4321 node --test tests/browser/cpp-pilot.mjs`. The Playwright suite uses Chrome and exercises editing in the lab and the book, recompilation, Clang diagnostics, failing preconditions and postconditions, and unchanged metrics for passing contracts. [Playwright suite](../tests/browser/cpp-pilot.mjs)

## Español

### Entradas y compilación

El piloto cubre búsquedas lineales, cuantificadores y conteos por predicado en rangos delimitados y contados, además de `for_each`. El editor reúne el algoritmo, sus dependencias visibles y un ejemplo separado en `void run()`. El editor abre en el algoritmo seleccionado. Ambos se pueden editar en el lab y en _Elements of Programming_ (EoP). El libro incorpora el mismo lab en un iframe y sincroniza el ejemplo seleccionado con el lector. La preferencia de lenguaje se conserva al cambiar de página. [Entrada del lab](../public/assets/js/algorithms/lab.js) · [Lector de EoP](../src/lab/eop-reader.ts)

**Iniciar** compara el contenido del editor con el ejemplo original. Para el original usa el módulo WebAssembly incluido en el sitio. Si hay cambios, envía el código a un Web Worker para compilarlo. El parámetro `compile=browser` en la URL del lab fuerza esta segunda vía incluso con el código original. El sitio sirve el compilador como archivos estáticos y el worker lo carga a demanda (unos 100 MB). El worker le pasa a Clang el código y los encabezados del lab mediante un sistema de archivos en memoria. El código editado se compila y se ejecuta en el navegador. [Lab en el navegador](https://componentsprogramming.com/algoritmos/?snippet=find_if&impl=cpp) · [Worker](../src/lab/cpp-browser-worker.js) · [YoWASP Clang](https://github.com/YoWASP/clang/blob/develop/npmjs/README.md)

El worker usa **Clang y LLD compilados para WebAssembly**, provistos por `@yowasp/clang`. El destino es `wasm32-wasip1` en modo C++26 y el enlace usa la libc++ incluida con el compilador. Un encabezado precompilado incorpora `<array>`, `<vector>`, `<string>`, `<string_view>`, `<algorithm>`, `<numeric>`, `<utility>`, `<tuple>` y `<cmath>` con `using namespace std;`. El editor muestra el código del ejemplo. El encabezado precompilado evita volcar las declaraciones de la biblioteca en el AST JSON del editor. El worker procesa el código del usuario en dos pasadas.

1. Extrae las cláusulas de contrato del lab y las reemplaza por espacios en una copia temporal. Así conserva los saltos de línea y las posiciones del editor. Pasa esa copia a Clang en modo de análisis sintáctico para obtener el árbol de sintaxis abstracta (AST) en JSON.
2. Usa el AST para insertar puntos de pausa, llamadas al visualizador y chequeos de contrato en esa copia. Convierte las posiciones en bytes UTF-8 que devuelve Clang a las posiciones UTF-16 del editor para resaltar el código original. Compila y enlaza el C++ generado en `output.wasm`. El módulo exporta su memoria, `_initialize()` para inicializar el reactor WASI y `run_pilot()`, que llama a la función `run()` del usuario. [Instrumentación del código](../src/lab/cpp-browser-instrumentation.js) · [Opciones de compilación y enlace](../src/lab/cpp-browser-worker.js)

### Ejecución y visualización

**Iniciar** prepara el módulo y **Paso siguiente** empieza o reanuda la ejecución. El programa editado corre en el worker con el motor WebAssembly del navegador. El lab usa `WebAssembly.promising` para envolver `run_pilot()` y `WebAssembly.Suspending` para envolver el punto de pausa importado. Al llegar a uno de esos puntos, el worker devuelve una promesa pendiente y le envía a la interfaz el fragmento de código y los eventos acumulados. El clic siguiente resuelve la promesa y reanuda esa misma ejecución. El lab genera puntos de pausa en las declaraciones, las condiciones de las ramas y los bucles, las instrucciones ejecutadas, los retornos y las instrucciones de `run()`. El paso a paso de un cuantificador puede entrar en una búsqueda que aparece en el mismo editor. [Ejecución en el navegador](../src/lab/cpp-browser-worker.js) · [JSPI](https://v8.dev/blog/jspi)

Los encabezados C++ del lab registran las operaciones sobre iteradores y las llamadas a predicados. También proveen `rng` y `even`. Cada pausa toma los valores de los parámetros y locales inicializados que se ven en esa línea de la función activa. Se pueden dibujar escalares, arreglos y vectores de enteros, iteradores del lab y los miembros de un resultado de búsqueda contada. `rng` produce iteradores del lab para arreglos de C, `std::array<int, N>` y `std::vector<int>`. Una variable local aparece tras ejecutar su declaración y desaparece al salir de su bloque. Si un bloque declara otra variable con el mismo nombre, se muestra la del bloque interior mientras esté en alcance. El visualizador compartido también dibuja cada secuencia apuntada por un iterador visible, con su nombre original y la acción de copiar, aunque su declaración esté fuera del alcance actual. Al terminar queda el estado del ejemplo justo antes de salir de `run()`. El registro de operaciones recibe por separado las comparaciones, lecturas, avances y llamadas a predicados. Ambas vías comparten el runtime WebAssembly y el adaptador de visualización. Los ejemplos precompilados se pausan en el hilo principal. [Encabezados del lab](../src/lab/cpp/) · [Runtime WebAssembly](../src/lab/cpp-runtime.js) · [Adaptador de visualización](../src/lab/cpp-pilot.js)

### Contratos

El piloto reconoce `pre(expresión)`, `post(expresión)` y `post(resultado: expresión)` después de la lista de parámetros de una función instrumentada. También admite una captura por valor por poscondición con `post [nombre = expresión] (resultado: condición)` o la copia de un parámetro con `post [nombre] (condición)`. La sintaxis sigue la propuesta P3098. Primero se verifican las precondiciones y luego se evalúan las capturas sin registrar operaciones, antes de que el cuerpo avance los iteradores. Si hay poscondiciones, el código generado evalúa una sola vez la expresión de retorno, vincula el resultado, comprueba las cláusulas y devuelve ese valor. Los chequeos reciben referencias constantes a los parámetros y, si tiene un nombre en la cláusula, al resultado. [Instrumentación de contratos](../src/lab/cpp-browser-instrumentation.js) · [P3098](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2024/p3098r1.pdf)

El [ejemplo de arriba](#contracts) admite rangos vacíos y en ese caso devuelve el iterador de fin. Usá `pre(false)` para probar un fallo. Mientras se evalúa una cláusula, el runtime compartido omite las pausas y los eventos del visualizador. Así, el chequeo queda fuera de las estadísticas, el registro de operaciones y la salida. Si falla, informa el tipo de cláusula, la línea y el fragmento del código para que la interfaz detenga la ejecución y lo resalte. Las expresiones de contrato deben ser puras. Las referencias constantes y la supresión de eventos no revierten efectos secundarios arbitrarios de C++. [Chequeo en C++](../src/lab/cpp/visualizer.hpp) · [Ejecución en el worker](../src/lab/cpp-browser-worker.js)

La instrumentación actual admite declaraciones locales, un bucle de recorrido y un `return` final, además de funciones breves que delegan en otro algoritmo. Los ejemplos de búsqueda, cuantificación y conteo declaran `data` y guardan en `result` lo que devuelve el algoritmo. Se pueden elegir otros nombres al editar el código. Los contratos de búsqueda en rangos delimitados comprueban el rango, la posición devuelta y los valores anteriores. Una búsqueda contada devuelve un iterador y la cantidad de elementos restantes, incluida la coincidencia cuando la encuentra. Sus contratos comparan la posición devuelta con los avances que se deducen de esa cantidad. Los cuantificadores comprueban el rango al entrar y calculan el booleano en una sola pasada. Los conteos comprueban que el resultado esté entre cero y la cantidad de elementos de entrada. Con los iteradores de arreglo del lab, la longitud del rango se obtiene en tiempo constante mediante una resta de punteros. El chequeo prescinde de otra evaluación del predicado y de un segundo recorrido. En `for_each` la precondición del rango es ejecutable. Los efectos ordenados de un procedimiento arbitrario se especifican en texto. El ejemplo y su prueba comprueban el estado acumulado directamente. Hoy el lab traduce las cláusulas a chequeos de C++. Para usar Contracts nativos de C++26 hace falta una versión de Clang que los implemente y pueda correr en el navegador. El paso a paso y la visualización de variables se limitan a los puntos de pausa y los datos que expone el piloto. [Instrumentación del código](../src/lab/cpp-browser-instrumentation.js)

### Build y verificación

- `npm run build` empaqueta los ejemplos Wasm versionados, los archivos del compilador y el worker. El build del sitio agrega una huella del contenido a la URL del worker que usa el lab. [Build de recursos](../scripts/build-quickjs.mjs) · [Versionado de recursos](../scripts/version-lab-assets.mjs)
- `npm run build:cpp-pilot` regenera los ejemplos precompilados con un Clang local capaz de generar WebAssembly y con `wasm-ld`. Usá `CXX` y `WASM_LD` para elegir las herramientas. El script prefiere el modo C++26 y usa C++23 si hace falta. [Ejemplos precompilados](../scripts/build-cpp-pilot.sh)
- Levantá el sitio con `npm run dev` y corré `LAB_BROWSER_URL=http://127.0.0.1:4321 node --test tests/browser/cpp-pilot.mjs`. Las pruebas de Playwright usan Chrome y cubren la edición en el lab y el libro, la recompilación, los diagnósticos de Clang, los fallos de pre y poscondición y las métricas de una ejecución con contratos válidos. [Pruebas de Playwright](../tests/browser/cpp-pilot.mjs)
