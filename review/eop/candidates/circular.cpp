@include collision_point.cpp

template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>
bool circular(T const& x, F f, P p) {
    // Precondition: p(x) ⇔ f(x) is defined
    T y = collision_point(x, f, p);
    return p(y) && x == f(y);
}
