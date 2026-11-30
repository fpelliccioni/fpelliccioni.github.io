void run() {
    int const links[] = {1, 2, 3, 1};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const result = connection_point_nonterminating_orbit(0, next);
}
