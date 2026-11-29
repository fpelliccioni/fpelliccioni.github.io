void run() {
    // TODO: adapt from TypeScript.
    // const d = seq(array_random(), "d", even, undefined, true);
    auto const [f, l] = rng(d);
    auto const m = successor(f, 5);
    if (!(partitioned_at_point(f, m, l, even))) {
        auto const m2 = partition_semistable(f, l, even);
        if (partitioned_at_point(f, m2, l, even)) {
        }
    }
    static_assert(false, "This generated example still needs adaptation");
}
