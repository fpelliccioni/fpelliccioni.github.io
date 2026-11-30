void run() {
    int const links[] = {2, 2, 3, 3};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const result = convergent_point(0, 1, next);
}
