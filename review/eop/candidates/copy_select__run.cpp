void run() {
    auto const evenAt = predicate_source(even);
    int const s[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    // TODO: adapt from TypeScript.
    // const z = seq(array_all_equal(size(s), "-"));
    copy_select(begin(s), end(s), begin(z), evenAt);
    static_assert(false, "This generated example still needs adaptation");
}
