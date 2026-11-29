void run() {
    int const data[] = {2, 4, 7, 8};
    auto const f = begin(data);
    auto const result = find_if_not_unguarded(f, even);
}
