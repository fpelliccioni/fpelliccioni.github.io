void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([1, 4, 3, 8], "d", undefined, "sll");
    auto const result = find_adjacent_mismatch_forward(begin(d), end(d), [](auto l, auto r) { return l < r; });
    if (!(result == end(d))) {
        auto const value = source(result);
    }
    static_assert(false, "This generated example still needs adaptation");
}
