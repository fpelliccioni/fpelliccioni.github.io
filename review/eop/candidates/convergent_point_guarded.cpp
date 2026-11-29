// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires Transformation<F>
Domain<F> convergent_point_guarded(Domain<F> x0,
                                   Domain<F> x1,
                                   Domain<F> y, F f) {
    // Precondition: $\func{reachable}(x0, y, f) \wedge \func{reachable}(x1, y, f)$
    typedef DistanceType<F> N;
    N d0 = distance(x0, y, f);
    N d1 = distance(x1, y, f);
    if      (d0 < d1) x1 = power_unary(x1, d1 - d0, f);
    else if (d1 < d0) x0 = power_unary(x0, d0 - d1, f);
    return convergent_point(x0, x1, f);
}

void run() {}
