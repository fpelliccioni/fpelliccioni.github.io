void run() {
    int const d[] = {1, 3, 8, 5, 6};
    auto const f = begin(d);
    auto const result = find_if_n(f, 5, even);
}
