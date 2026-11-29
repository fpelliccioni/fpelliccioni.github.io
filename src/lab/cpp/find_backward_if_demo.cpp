void run() {
    int const data[] = {2, 3, 8, 5, 7};
    auto const [f, l] = rng(data);
    auto const result = find_backward_if(f, l, even);
}
