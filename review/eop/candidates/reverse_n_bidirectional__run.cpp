void run() {
    int const d[] = {1, 2, 3, 4, 5};
    auto const [f, l] = rng(d);
    reverse_n_bidirectional(f, l, size(d));
}
