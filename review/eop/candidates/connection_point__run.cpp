void run() {
    int const links[] = {1, 2, 3, 1};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const hasNext = [&](int x) { return 0 <= x && x < size(links); };
    auto const result = connection_point(0, next, hasNext);
}
