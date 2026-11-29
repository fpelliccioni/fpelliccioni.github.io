void run() {
    int const data[] = {1, 3, 5, 8};
    auto const f = begin(data);
    auto const result = none_n(f, 3, even);
}
