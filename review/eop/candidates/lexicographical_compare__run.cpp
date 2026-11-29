void run() {
    int const left[] = {9, 7, 1};
    int const right[] = {9, 5, 8};
    auto const before = lexicographical_compare(begin(left), end(left), begin(right), end(right), [](auto l, auto r) { return l > r; });
}
