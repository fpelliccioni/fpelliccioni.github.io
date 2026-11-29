void run() {
    int const d[] = {1, 2, 3, 4, 5, 6};
    auto const [f, l] = rng(d);
    auto const m = successor(f, 2);
    auto const sourceFor = k_rotate_from_permutation_indexed(f, m, l);
    rotate_cycles(f, m, l, sourceFor);
}
