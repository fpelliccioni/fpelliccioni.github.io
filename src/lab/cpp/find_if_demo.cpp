void run() {
    int const data[] = {1, 3, 8, 5, 6};
    auto const [f, l] = rng(data);
    auto const result = find_if(f, l, even);
}
