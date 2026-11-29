void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([2, 3, 4], "d", undefined, "stream");
    auto const product = reduce_nonempty(begin(d), end(d), [](auto l, auto r) { return l * r; });
    static_assert(false, "This generated example still needs adaptation");
}
