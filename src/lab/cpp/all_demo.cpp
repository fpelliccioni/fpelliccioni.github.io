void run() {
    int const data[] = {2, 4, 6};
    auto const [f, l] = rng(data);
    auto const result = all(f, l, even);
}
