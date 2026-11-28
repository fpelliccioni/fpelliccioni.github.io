void run() {
    int const data[] = {2, 4, 7, 8, 10};
    auto const [f, l] = rng(data);
    auto const result = find_if_not(f, l, even);
}
