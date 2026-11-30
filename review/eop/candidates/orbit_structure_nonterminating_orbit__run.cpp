void run() {
    int const links[] = {1, 2, 3, 1};
    auto const first = begin(links);
    auto const next = [first](int x) { return source(successor(first, x)); };
    auto const result = orbit_structure_nonterminating_orbit(0, next);
    auto const [distance, cycleSteps, point] = result;
}
