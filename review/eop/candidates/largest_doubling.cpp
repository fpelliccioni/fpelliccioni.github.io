template<typename T>
    requires ArchimedeanMonoid<T>
T largest_doubling(T a, T b)
    pre(a >= b && b > 0) {
    while (b <= a - b) b = b + b;
    return b;
}
