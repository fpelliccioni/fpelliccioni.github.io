void run() {
    auto const evenAt = predicate_source(even);
    int const s[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    // TODO: adapt from TypeScript.
    // const evens = seq(array_all_equal(size(s), "-"));
    // TODO: adapt from TypeScript.
    // const odds = seq(array_all_equal(size(s), "-"));
    split_copy_n(begin(s), size(s), begin(odds), begin(evens), evenAt);
    static_assert(false, "This generated example still needs adaptation");
}
