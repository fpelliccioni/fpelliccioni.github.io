template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_recursive(T a, T b)
    pre(a >= b && b > 0) {
    if (a - b >= b) {
        a = remainder_recursive(a, b + b);
        if (a < b) return a;
    }
    return a - b;
}

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    return remainder_recursive(a, b);
}
