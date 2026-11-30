template <Regular T, Transformation<T> F>
OrbitDistance distance(T x, T const& y, F f) {
    // Precondition: y is reachable from x under f.
    OrbitDistance n = 0;
    while (x != y) {
        x = f(x);
        ++n;
    }
    return n;
}
