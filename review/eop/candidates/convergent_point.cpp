template <Regular T, Transformation<T> F>
T convergent_point(T x0, T x1, F f) {
    // Precondition: f^n(x0) = f^n(x1) for some n ≥ 0.
    while (x0 != x1) {
        x0 = f(x0);
        x1 = f(x1);
    }
    return x0;
}
