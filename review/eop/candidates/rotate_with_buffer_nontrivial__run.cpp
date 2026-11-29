void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([1, 2, 3, 4, 5], "d", undefined, "sll");
    auto const [f, l] = rng(d);
    auto const m = successor(f, 2);
    int const buffer[] = {0, 0, 0, 0, 0};
    rotate_with_buffer_nontrivial(f, m, l, begin(buffer));
    static_assert(false, "This generated example still needs adaptation");
}
