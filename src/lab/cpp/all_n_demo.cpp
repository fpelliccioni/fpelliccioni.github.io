void run() {
    int const data[] = {2, 4, 6, 7};
    auto const f = begin(data);
    auto const result = all_n(f, 3, even);
}
