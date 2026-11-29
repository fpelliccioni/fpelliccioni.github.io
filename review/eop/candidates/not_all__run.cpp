void run() {
    int const d[] = {2, 3, 4};
    auto const [f, l] = rng(d);
    auto const result = not_all(f, l, even);
}
