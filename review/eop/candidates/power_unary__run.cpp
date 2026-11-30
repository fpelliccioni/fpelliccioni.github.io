void run() {
    int const links[] = {1, 2, 3};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const result = power_unary(0, 3, next);
}
