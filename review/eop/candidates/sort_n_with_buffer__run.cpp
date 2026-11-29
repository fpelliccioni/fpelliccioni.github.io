void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([5, 2, 1, 3, 2, 4, 1], "d", undefined, "sll");
    int const buffer[] = {0, 0, 0, 0};
    sort_n_with_buffer(begin(d), size(d), begin(buffer), [](auto l, auto r) { return l < r; });
    static_assert(false, "This generated example still needs adaptation");
}
