void run() {
    int const d[] = {1, 2, 3};
    auto const [f, l] = rng(d);
    auto const result = some(f, l, even);
}
