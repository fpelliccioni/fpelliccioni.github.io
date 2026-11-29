void run() {
    int const d[] = {2, 3, 4};
    auto const result = reduce(begin(d), end(d), [](auto l, auto r) { return l * r; }, 1);
    auto const empty = reduce(begin(d), begin(d), [](auto l, auto r) { return l * r; }, 1);
}
