// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
QuotientType<T> slow_quotient(T a, T b)
    pre(a >= 0 && b > 0) {
    QuotientType<T> n(0);
    while (b <= a) {
        a = a - b;
        n = successor(n);
    }
    return n;
}

void run() {
    auto const a = 137;
    auto const b = 12;
    auto const result = slow_quotient(a, b);
}
