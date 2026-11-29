void run() {
    int const d[] = {2, 3, 4, 7};
    auto const f = begin(d);
    auto const result = find_backward_if(f, end(d), even);
    if (!(result == f)) {
        auto const value = source(predecessor(result));
    }
}
