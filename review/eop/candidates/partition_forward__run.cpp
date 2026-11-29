void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([2, 7, 4, 1, 6, 3], "d", undefined, "sll");
    auto const f = begin(d);
    auto const point = partition_forward(f, end(d), even);
    auto const index = distance(f, point);
    static_assert(false, "This generated example still needs adaptation");
}
