void run() {
    int const links[] = {1, 2, 3};
    auto const first = begin(links);
    auto const next = [&](auto x) { return source(successor(first, x)); };
    auto const defined = [&](auto x) { return (x < size(links)); };
    auto const result = orbit_structure(0, next, defined);
    auto const [distance, cycleSteps, point] = result;
}
