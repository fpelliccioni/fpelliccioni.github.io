// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires EuclideanSemiring<T>
T gcd(T a, T b) {
    // Precondition: $\neg(a = 0 \wedge b = 0)$
    while (true) {
        if (b == T(0)) return a;
        a = remainder(a, b);
        if (a == T(0)) return b;
        b = remainder(b, a);
    }
}

template<typename T, typename S>
    requires EuclideanSemimodule<T, S>
T gcd(T a, T b) {
    // Precondition: $\neg(a = 0 \wedge b = 0)$
    while (true) {
        if (b == T(0)) return a;
        a = remainder(a, b);
        if (a == T(0)) return b;
        b = remainder(b, a);
    }
}

void run() {}
