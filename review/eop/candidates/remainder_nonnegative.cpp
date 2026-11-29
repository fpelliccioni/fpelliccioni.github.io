@include remainder_recursive.cpp

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    return remainder_recursive(a, b);
}
