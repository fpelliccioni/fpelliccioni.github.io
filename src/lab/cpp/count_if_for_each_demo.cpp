void run() {
    int const data[] = {2, 3, 4, 7, 8};
    auto const [f, l] = rng(data);
    auto const result = count_if_for_each(f, l, even);
}
