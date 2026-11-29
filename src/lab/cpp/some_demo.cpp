void run() {
    int const data[] = {1, 2, 3};
    auto const [f, l] = rng(data);
    auto const result = some(f, l, even);
}
