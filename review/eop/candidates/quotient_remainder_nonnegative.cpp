template<typename T>
    requires ArchimedeanMonoid<T>
pair<QuotientType<T>, T>
quotient_remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    using N = QuotientType<T>;
    if (a < b) return {N(0), a};
    if (a - b < b) return {N(1), T(a - b)};
    auto const q = quotient_remainder_nonnegative(a, b + b);
    N m = twice(q.m0);
    a = q.m1;
    if (a < b) return {m, a};
    else       return {successor(m), T(a - b)};
}
