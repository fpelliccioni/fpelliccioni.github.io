void run() {
    int const links[] = {1, 4, 3, 2};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const hasNext = [&](int x) { return 0 <= x && x < size(links); };
    auto const from0 = terminating(0, next, hasNext);
    auto const from2 = terminating(2, next, hasNext);
}
