void run() {
    // links[x] is the next state after x.
    int const links[] = {1, 4, 3, 2};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const hasNext = [&](int x) { return 0 <= x && x < size(links); };

    // 0 → 1 → 4, where there is no next state.
    auto const chainTerminates = terminating(0, next, hasNext);

    // 2 → 3 → 2 → ..., repeating forever.
    auto const cycleTerminates = terminating(2, next, hasNext);
}
