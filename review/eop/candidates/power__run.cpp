void run() {
    auto const n = 41;
    auto const a = 59;
    auto const p = power(a, n, [](auto l, auto r) { return l * r; });
    // TODO: adapt from TypeScript.
    // const m1 = new SquareMatrix(2, [2, 1, 5, 3]);
    // TODO: adapt from TypeScript.
    // const m1Text = m1.str();
    // TODO: adapt from TypeScript.
    // const inverseText = m1.multiplicative_inverse()?.str();
    auto const m2 = power(m1, -(5), [](auto l, auto r) { return l * r; });
    // TODO: adapt from TypeScript.
    // const m2Text = m2.str();
    // TODO: adapt from TypeScript.
    // const m3 = new SquareMatrix(2, [3, 6, 1, 2]);
    auto const m4 = power(m3, 5, [](auto l, auto r) { return l * r; });
    // TODO: adapt from TypeScript.
    // const m4Text = m4.str();
    static_assert(false, "This generated example still needs adaptation");
}
