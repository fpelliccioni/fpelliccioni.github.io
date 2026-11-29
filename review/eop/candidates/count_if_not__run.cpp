void run() {
    int const d[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    auto const [f, l] = rng(d);
    auto const n = count_if_not(f, l, even);
}
