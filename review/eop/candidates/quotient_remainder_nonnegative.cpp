template<typename T>
    requires ArchimedeanMonoid<T>
lab::pair<QuotientType<T>, T>
quotient_remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    typedef QuotientType<T> N;
    if (a < b) return lab::pair<N, T>(N(0), a);
    if (a - b < b) return lab::pair<N, T>(N(1), a - b);
    lab::pair<N, T> q = quotient_remainder_nonnegative(a, b + b);
    N m = twice(q.m0);
    a = q.m1;
    if (a < b) return lab::pair<N, T>(m, a);
    else       return lab::pair<N, T>(successor(m), a - b);
}
