void run() {
    int const d[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    auto const [f, l] = rng(d);
    auto const m = potential_partition_point(f, l, even);
    auto const offset = distance(begin(d), m);
    auto const partitionValue = source(m);
    auto const p = partition_semistable(f, l, even);
}
