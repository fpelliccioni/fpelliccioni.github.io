void run() {
    int const d[] = {2, 4, 8, 7};
    auto const result = find_if_not_unguarded(begin(d), even);
    auto const value = source(result);
}
