// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires Transformation<F>
triple<DistanceType<F>, DistanceType<F>, Domain<F>>
orbit_structure_nonterminating_orbit(Domain<F> const& x, F f) {
    typedef DistanceType<F> N;
    Domain<F> y = connection_point_nonterminating_orbit(x, f);
    return triple<N, N, Domain<F>>(distance(x, y, f),
                                   distance(f(y), y, f),
                                   y);
}

void run() {}
