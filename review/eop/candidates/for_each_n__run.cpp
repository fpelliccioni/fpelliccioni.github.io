void run() {
    // TODO: adapt from TypeScript.
    // const d = seq([2, 4, 6, 8], "d", undefined, "stream");
    auto total = 0;
    auto const [accumulate, next] = for_each_n(begin(d), 2, [&](auto x) { total = (total + x); });
    for_each(next, end(d), accumulate);
    static_assert(false, "This generated example still needs adaptation");
}
