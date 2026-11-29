void run() {
    int const data[] = {7, 7, 11, 7};
    auto const [f, l] = rng(data);
    auto const result = find_not(f, l, 7);
}
