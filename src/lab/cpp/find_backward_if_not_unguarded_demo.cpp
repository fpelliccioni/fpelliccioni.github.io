void run() {
    int const data[] = {1, 3, 8, 6};
    auto const l = end(data);
    auto const result = find_backward_if_not_unguarded(l, even);
}
