void run() {
    int const a1[] = {91, 61, 50, 78, 18, 22, 26, 52};
    int const a2[] = {92, 8, 22, 35, 22};
    insertion_sort(begin(a1), end(a1), [](auto l, auto r) { return l > r; });
    insertion_sort(begin(a2), end(a2), [](auto l, auto r) { return l > r; });
    // TODO: adapt from TypeScript.
    // const r = seq(array_all_equal(size(a1) + size(a2), '-'));
    merge_copy_backward(begin(a1), end(a1), begin(a2), end(a2), end(r), [](auto l, auto r) { return l < r; });
    static_assert(false, "This generated example still needs adaptation");
}
