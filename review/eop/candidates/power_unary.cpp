template <Regular T, Integer N, Transformation<T> F>
T power_unary(T x, N n, F f)
    pre(n >= 0) {
    // Precondition: f^i(x) is defined for every i in [1, n].
    while (n != 0) {
        --n;
        x = f(x);
    }
    return x;
}
