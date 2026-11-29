template<typename T>
    requires ArchimedeanMonoid<T>
T largest_doubling(T a, T b)
    pre(a >= b && b > 0) {
    while (b <= a - b) b = b + b;
    return b;
}

template<typename T>
    requires HalvableMonoid<T>
T remainder_nonnegative_iterative(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    T c = largest_doubling(a, b);
    a = a - c;
    while (c != b) {
        c = half(c);
        if (c <= a) a = a - c;
    }
    return a;
}
