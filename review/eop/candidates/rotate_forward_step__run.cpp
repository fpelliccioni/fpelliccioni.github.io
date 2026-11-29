void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([1, 2, 3, 4, 5], "d", undefined, "sll");
    auto const [f, l] = rng(d);
    auto const m = successor(f, 2);
    auto const [first, middle] = rotate_forward_step(f, m, l);
    auto const firstIndex = distance(f, first);
    auto const middleIndex = distance(f, middle);
    static_assert(false, "This generated example still needs adaptation");
}
