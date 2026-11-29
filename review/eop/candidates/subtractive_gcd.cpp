// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires EuclideanMonoid<T>
T subtractive_gcd(T a, T b)
    pre(a >= 0 && b >= 0 && (a != 0 || b != 0)) {
    while (true) {
        if (b == T(0)) return a;
        while (b <= a) a = a - b;
        if (a == T(0)) return b;
        while (a <= b) b = b - a;
    }
}

void run() {
    auto const result = subtractive_gcd(196, 42);
}
