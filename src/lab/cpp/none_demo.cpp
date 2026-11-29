void run() {
    int const data[] = {1, 3, 5};
    auto const [f, l] = rng(data);
    auto const result = none(f, l, even);
}
