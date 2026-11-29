void run() {
    int const d[] = {2, 4, 7, 8};
    auto const l = end(d);
    auto const result = find_if_not(begin(d), l, even);
    if (!(result == l)) {
        auto const value = source(result);
    }
}
