void run() {
    int const data[] = {1, 3, 8, 5, 6};
    auto const f = begin(data);
    auto const result = find_if_unguarded(f, even);
}
