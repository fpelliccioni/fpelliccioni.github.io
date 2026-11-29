void run() {
    int const d[] = {1, 5, 1, 1, 3, 3, 3, 7, 3, 2, 6, 4};
    auto const p = partition_point_n(begin(d), size(d), even);
    auto const partitionValue = source(p);
}
