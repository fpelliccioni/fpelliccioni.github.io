void run() {
    int const d[] = {2, 7, 4, 1, 6, 3};
    auto const f = begin(d);
    auto const point = partition_bidirectional(f, end(d), even);
    auto const index = distance(f, point);
}
