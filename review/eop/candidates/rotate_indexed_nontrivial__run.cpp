void run() {
    int const d[] = {1, 2, 3, 4, 5};
    auto const [f, l] = rng(d);
    auto const m = successor(f, 2);
    rotate_indexed_nontrivial(f, m, l);
}
