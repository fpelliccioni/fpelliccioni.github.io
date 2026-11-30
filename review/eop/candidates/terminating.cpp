@include collision_point.cpp

template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>
bool terminating(T const& x, F f, P p) {
    // Precondition: p(x) ⇔ f(x) is defined
    return !p(collision_point(x, f, p));
}
