void run() {
    int const d[] = {1, 3, 5, 8};
    auto const result = find_if_unguarded(begin(d), even);
    auto const value = source(result);
}
