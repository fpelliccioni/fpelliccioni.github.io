void run() {
    auto const lti = [&](auto x, auto y) { return (source(x) < source(y)); };
    int const a1[] = {91, 61, 50, 78, 18, 22, 26, 52};
    int const a2[] = {92, 8, 22, 35, 22};
    insertion_sort(begin(a1), end(a1), [](auto l, auto r) { return l > r; });
    insertion_sort(begin(a2), end(a2), [](auto l, auto r) { return l > r; });
    // TODO: adapt from TypeScript.
    // const r = seq(array_all_equal(size(a1) + size(a2), '-'));
    combine_copy_backward(begin(a1), end(a1), begin(a2), end(a2), end(r), lti);
    static_assert(false, "This generated example still needs adaptation");
}
