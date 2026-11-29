void run() {
    int const d[] = {2, 4, 6};
    auto total = 0;
    auto const accumulate = for_each(begin(d), end(d), [&](auto x) { total = (total + x); });
    accumulate(8);
}
