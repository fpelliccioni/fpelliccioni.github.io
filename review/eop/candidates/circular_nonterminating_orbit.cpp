@include collision_point_nonterminating_orbit.cpp

template <Regular T, Transformation<T> F>
bool circular_nonterminating_orbit(T const& x, F f) {
    // Precondition: the orbit from x eventually cycles.
    return x == f(collision_point_nonterminating_orbit(x, f));
}
