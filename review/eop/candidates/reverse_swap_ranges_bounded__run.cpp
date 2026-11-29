void run() {
    int const left[] = {1, 2, 3, 4};
    int const right[] = {5, 6, 7};
    auto const [f0, l0] = rng(left);
    auto const [f1, l1] = rng(right);
    reverse_swap_ranges_bounded(f0, l0, f1, l1);
}
