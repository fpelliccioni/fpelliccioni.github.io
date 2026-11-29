void run() {
    int const d[] = {2, 4, 6, 7, 9};
    auto const [f, l] = rng(d);
    auto const result = partition_point(f, l, even);
    auto const index = distance(f, result);
}
