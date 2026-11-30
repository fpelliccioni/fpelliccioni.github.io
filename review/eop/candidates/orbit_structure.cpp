@include connection_point.cpp
@include distance.cpp

template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>
OrbitStructure<T> orbit_structure(T const& x, F f, P p) {
    // Precondition: p(x) ⇔ f(x) is defined
    T y = connection_point(x, f, p);
    auto const m = distance(x, y, f);
    OrbitDistance n = 0;
    if (p(y)) n = distance(f(y), y, f);
    // Terminating: m = h - 1 and n = 0.
    // Otherwise: m = h and n = c - 1.
    return {m, n, y};
}
