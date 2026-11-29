// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T largest_doubling(T a, T b)
    pre(a >= b && b > 0) {
    while (b <= a - b) b = b + b;
    return b;
}

// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires HalvableMonoid<T>
pair<QuotientType<T>, T>
quotient_remainder_nonnegative_iterative(T a, T b)
    pre(a >= 0 && b > 0) {
    typedef QuotientType<T> N;
    if (a < b) return pair<N, T>(N(0), a);
    T c = largest_doubling(a, b);
    a = a - c;
    N n(1);
    while (c != b) {
        n = twice(n);
        c = half(c);
        if (c <= a) {
            a = a - c;
            n = successor(n);
        }
    }
    return pair<N, T>(n, a);
}

void run() {
    auto const a = 137;
    auto const b = 12;
    auto const [q, r] = quotient_remainder_nonnegative_iterative(a, b);
}
