void run() {
    int const data[] = {1, 4, 5, 7};
    auto const f = begin(data);
    auto const result = some_n(f, 3, even);
}
