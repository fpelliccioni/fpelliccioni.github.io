void run() {
    int const d[] = {2, 4, 7, 8};
    auto const f = begin(d);
    auto const result = find_if_not_n(f, 4, even);
}
