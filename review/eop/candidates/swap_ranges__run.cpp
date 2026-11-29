void run() {
    // TODO: adapt from TypeScript.
    // function exchange_values(x, y) {
    // const t = source(x);
    // sink(x, source(y));
    // sink(y, t);
    // }
    int const s[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9};
    // TODO: adapt from TypeScript.
    // const z = seq(array_all_equal(size(s), '-'));
    swap_ranges(successor(begin(s), 5), end(s), begin(z));
    static_assert(false, "This generated example still needs adaptation");
}
