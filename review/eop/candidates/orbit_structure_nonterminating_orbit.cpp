@include connection_point_nonterminating_orbit.cpp
@include distance.cpp

template <Regular T, Transformation<T> F>
OrbitStructure<T> orbit_structure_nonterminating_orbit(T const& x, F f) {
    // Precondition: the orbit from x eventually cycles.
    T y = connection_point_nonterminating_orbit(x, f);
    return {distance(x, y, f), distance(f(y), y, f), y};
}
