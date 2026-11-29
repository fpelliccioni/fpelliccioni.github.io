void run() {
    int const d[] = {0, 2, 0, 4, 0, 8};
    auto const sum = reduce_nonzeroes(begin(d), end(d), [](auto l, auto r) { return l + r; }, 0);
}
