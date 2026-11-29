void run() {
    int const d[] = {1, 7, 4, 8};
    auto const result = find_backward_if_not_unguarded(end(d), even);
    auto const value = source(result);
}
