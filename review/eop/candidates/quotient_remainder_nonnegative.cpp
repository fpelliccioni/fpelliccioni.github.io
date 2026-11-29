// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
pair<QuotientType<T>, T>
quotient_remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    typedef QuotientType<T> N;
    if (a < b) return pair<N, T>(N(0), a);
    if (a - b < b) return pair<N, T>(N(1), a - b);
    pair<N, T> q = quotient_remainder_nonnegative(a, b + b);
    N m = twice(q.m0);
    a = q.m1;
    if (a < b) return pair<N, T>(m, a);
    else       return pair<N, T>(successor(m), a - b);
}

void run() {
    auto const a = 137;
    auto const b = 12;
    auto const [q, r] = quotient_remainder_nonnegative(a, b);
}
