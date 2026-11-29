void run() {
    int const data[] = {7, 7, 11, 7};
    auto const f = begin(data);
    auto const result = find_not_n(f, 3, 7);
}
