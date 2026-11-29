void run() {
    auto const hasLowerDigitSum = [&](auto x, auto y) { return (digitSum(x) < digitSum(y)); };
    int const d[] = {11, 22, 49, 58, 67};
    auto const lb = lower_bound_n(begin(d), size(d), 38, hasLowerDigitSum);
    auto const insertionValue = source(lb);
}
