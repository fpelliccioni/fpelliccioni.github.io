void run() {
    int const d[] = {1, 3, 5, 2, 3, 4};
    int const buffer[] = {0};
    auto const f = begin(d);
    auto const m = successor(f, 3);
    merge_n_adaptive(f, 3, m, 3, begin(buffer), size(buffer), [](auto l, auto r) { return l < r; });
}
