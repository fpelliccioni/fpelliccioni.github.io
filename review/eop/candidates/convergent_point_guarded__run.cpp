void run() {
    int const links[] = {1, 2, 3, 3};
    auto const first = begin(links);
    auto const next = [&](auto x) { return source(successor(first, x)); };
    auto const defined = [&](auto x) { return (x < size(links)); };
    auto const result = convergent_point_guarded(0, 2, 3, next, defined);
}
