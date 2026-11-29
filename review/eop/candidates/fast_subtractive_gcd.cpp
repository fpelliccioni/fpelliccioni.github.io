// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires EuclideanMonoid<T>
T fast_subtractive_gcd(T a, T b)
    pre(a >= 0 && b >= 0 && (a != 0 || b != 0)) {
    while (true) {
        if (b == T(0)) return a;
        a = remainder_nonnegative(a, b);
        if (a == T(0)) return b;
        b = remainder_nonnegative(b, a);
    }
}

void run() {}
