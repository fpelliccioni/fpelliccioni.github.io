void run() {
    auto const sameDigitSum = [&](auto a, auto b) { return (digitSum(a) == digitSum(b)); };
    int const left[] = {12, 23};
    // TODO: adapt from TypeScript.
    // const right = seq([21, 32], "right", undefined, "stream");
    auto const equivalent = lexicographical_equivalent(begin(left), end(left), begin(right), end(right), sameDigitSum);
    static_assert(false, "This generated example still needs adaptation");
}
