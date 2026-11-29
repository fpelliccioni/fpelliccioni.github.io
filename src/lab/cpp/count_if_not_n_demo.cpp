void run() {
    int const data[] = {2, 3, 4, 7, 8};
    auto const f = begin(data);
    auto const result = count_if_not_n(f, 4, even);
}
