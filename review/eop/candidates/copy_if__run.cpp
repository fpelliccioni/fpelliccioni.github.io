void run() {
    int const s[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    // TODO: adapt from TypeScript.
    // const z = seq(array_all_equal(size(s), "-"));
    copy_if(begin(s), end(s), begin(z), even);
    static_assert(false, "This generated example still needs adaptation");
}
