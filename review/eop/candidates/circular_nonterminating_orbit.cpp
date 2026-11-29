template<typename F>
    requires Transformation<F>
bool circular_nonterminating_orbit(Domain<F> const& x, F f) {
    return x == f(collision_point_nonterminating_orbit(x, f));
}

void run() {}
