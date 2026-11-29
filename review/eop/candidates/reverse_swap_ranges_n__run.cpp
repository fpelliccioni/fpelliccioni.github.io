void run() {
    int const left[] = {1, 2, 3, 4};
    int const right[] = {5, 6, 7};
    auto const l = end(left);
    reverse_swap_ranges_n(l, begin(right), 2);
}
