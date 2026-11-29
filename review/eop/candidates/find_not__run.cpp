void run() {
    int const d[] = {7, 7, 11, 7};
    auto const result = find_not(begin(d), end(d), 7);
    if (!(result == end(d))) {
        auto const value = source(result);
    }
}
