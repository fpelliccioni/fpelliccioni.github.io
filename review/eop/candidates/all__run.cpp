void run() {
    int const d[] = {2, 4, 6};
    auto const [f, l] = rng(d);
    auto const result = all(f, l, even);
}
