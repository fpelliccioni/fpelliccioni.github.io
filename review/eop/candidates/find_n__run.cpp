void run() {
    int const d[] = {3, 7, 11, 7, 13};
    auto const [result, remaining] = find_n(begin(d), size(d), 7);
    if (!(remaining == 0)) {
        auto const value = source(result);
    }
}
