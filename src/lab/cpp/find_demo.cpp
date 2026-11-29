void run() {
    int const data[] = {3, 9, 5, 9};
    auto const [f, l] = rng(data);
    auto const result = ::find(f, l, 9);
}
