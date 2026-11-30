@include collision_point.cpp
@include convergent_point.cpp

template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>
T connection_point(T const& x, F f, P p) {
    // Precondition: p(x) ⇔ f(x) is defined
    T y = collision_point(x, f, p);
    if (!p(y)) return y;
    return convergent_point(x, f(y), f);
}
