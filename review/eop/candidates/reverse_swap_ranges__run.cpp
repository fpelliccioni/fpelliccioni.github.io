void run() {
    int const left[] = {1, 2, 3, 4};
    auto const [f, l] = rng(left);
    int const target[] = {5, 6, 7, 8};
    reverse_swap_ranges(f, l, begin(target));
}
