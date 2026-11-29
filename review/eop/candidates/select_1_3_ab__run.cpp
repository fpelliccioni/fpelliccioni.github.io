void run() {
    auto const a = 1;
    auto const b = 2;
    auto const c = 91;
    auto const m = select_1_3_ab(a, b, c, [](auto l, auto r) { return l < r; });
}
