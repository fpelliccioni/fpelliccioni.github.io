void run() {
    // TODO: adapt from TypeScript.
    // const d = seq(array_random(), "d", even, undefined, true);
    auto const [f, l] = rng(d);
    if (!(partitioned(f, l, even))) {
        auto const p = partition_semistable(f, l, even);
        if (partitioned(f, l, even)) {
        }
    }
    static_assert(false, "This generated example still needs adaptation");
}
