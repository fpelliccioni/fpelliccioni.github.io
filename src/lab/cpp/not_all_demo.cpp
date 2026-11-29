void run() {
    int const data[] = {2, 3, 4};
    auto const [f, l] = rng(data);
    auto const result = not_all(f, l, even);
}
