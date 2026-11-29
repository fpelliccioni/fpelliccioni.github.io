// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires Transformation<F>
Domain<F>
connection_point_nonterminating_orbit(Domain<F> const& x, F f) {
    return convergent_point(
        x,
        f(collision_point_nonterminating_orbit(x, f)),
        f);
}

void run() {}
