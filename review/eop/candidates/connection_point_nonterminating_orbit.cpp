@include collision_point_nonterminating_orbit.cpp
@include convergent_point.cpp

template <Regular T, Transformation<T> F>
T connection_point_nonterminating_orbit(T const& x, F f) {
    // Precondition: the orbit from x eventually cycles.
    return convergent_point(
        x,
        f(collision_point_nonterminating_orbit(x, f)),
        f);
}
