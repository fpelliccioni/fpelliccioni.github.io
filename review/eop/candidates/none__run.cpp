void run() {
    int const d[] = {1, 3, 5};
    auto const [f, l] = rng(d);
    auto const result = none(f, l, even);
}
