void run() {
    int const d[] = {1, 2, 3, 4, 5};
    auto const [f, l] = rng(d);
    auto const m = successor(f, 2);
    int const buffer[] = {0, 0, 0, 0, 0};
    rotate_with_buffer_backward_nontrivial(f, m, l, begin(buffer));
}
