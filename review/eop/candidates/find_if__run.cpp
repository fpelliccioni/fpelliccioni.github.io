void run() {
    int const d[] = {1, 3, 8, 5, 6};
    auto const l = end(d);
    auto const result = find_if(begin(d), l, even);
    if (!(result == l)) {
        auto const value = source(result);
    }
}
