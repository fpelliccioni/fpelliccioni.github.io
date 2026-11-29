void run() {
    int const data[] = {2, 3, 4, 7, 8};
    auto const [f, l] = rng(data);
    auto const result = count_if(f, l, even);

    int const positions[] = {0, 1, 2, 3, 4};
    auto const j = begin(positions);
    auto const advanced = count_if(f, l, even, j);
}
