void run() {
    int const data[] = {3, 7, 11, 7, 13};
    auto const f = begin(data);
    auto const result = find_n(f, 5, 7);
}
