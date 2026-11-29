void run() {
    int const left[] = {2, 4, 6, 8};
    int const right[] = {2, 4, 7, 8};
    auto const [a, b] = find_mismatch(begin(left), end(left), begin(right), end(right), [](auto l, auto r) { return l == r; });
    if (!((a == end(left)) || (b == end(right)))) {
        auto const leftValue = source(a);
        auto const rightValue = source(b);
    }
}
