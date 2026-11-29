void run() {
    int const s[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9};
    int const z[] = {9, 8, 7, 6, 5, 4, 3, 2, 1, 0};
    auto const res = copy_bounded(successor(begin(s), 5), end(s), begin(z), end(z));
    // TODO: adapt from TypeScript.
    // const f1 = res[0];
    // TODO: adapt from TypeScript.
    // const f2 = res[1];
    static_assert(false, "This generated example still needs adaptation");
}
