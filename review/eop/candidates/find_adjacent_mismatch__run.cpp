void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([1, 4, 3, 8], "d", undefined, "stream");
    auto const result = find_adjacent_mismatch(begin(d), end(d), [](auto l, auto r) { return l < r; });
    if (!(result == end(d))) {
        auto const value = source(result);
    }
    static_assert(false, "This generated example still needs adaptation");
}
