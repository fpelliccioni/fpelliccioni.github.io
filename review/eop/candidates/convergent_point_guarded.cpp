@include distance.cpp
@include power_unary.cpp
@include convergent_point.cpp

template <Regular T, Transformation<T> F>
T convergent_point_guarded(T x0, T x1, T const& y, F f) {
    // Precondition: y is reachable from both x0 and x1.
    auto const d0 = distance(x0, y, f);
    auto const d1 = distance(x1, y, f);
    if (d0 < d1) x1 = power_unary(x1, d1 - d0, f);
    else if (d1 < d0) x0 = power_unary(x0, d0 - d1, f);
    return convergent_point(x0, x1, f);
}
