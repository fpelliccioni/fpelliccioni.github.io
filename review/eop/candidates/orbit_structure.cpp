// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F, typename P>
    requires Transformation<F> && UnaryPredicate<P> && SameAs<Domain<F>, Domain<P>>
triple<DistanceType<F>, DistanceType<F>, Domain<F>>
orbit_structure(Domain<F> const& x, F f, P p) {
    // Precondition: $p(x) \Leftrightarrow \text{$f(x)$ is defined}$
    typedef DistanceType<F> N;
    Domain<F> y = connection_point(x, f, p);
    N m = distance(x, y, f);
    N n(0);
    if (p(y)) n = distance(f(y), y, f);
    // Terminating: $m = h - 1 \wedge n = 0$
    // Otherwise:   $m = h \wedge n = c - 1$
    return triple<N, N, Domain<F>>(m, n, y);
}

void run() {}
