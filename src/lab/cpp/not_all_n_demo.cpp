void run() {
    int const data[] = {2, 3, 6, 8};
    auto const f = begin(data);
    auto const result = not_all_n(f, 3, even);
}
