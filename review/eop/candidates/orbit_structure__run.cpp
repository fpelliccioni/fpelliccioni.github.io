void run() {
    int const links[] = {1, 2, 3};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const hasNext = [&](int x) { return 0 <= x && x < size(links); };
    auto const result = orbit_structure(0, next, hasNext);
    auto const [distance, cycleSteps, point] = result;
}
