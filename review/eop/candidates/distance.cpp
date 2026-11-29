// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires Transformation<F>
DistanceType<F> distance(Domain<F> x, Domain<F> y, F f) {
    // Precondition: $y$ is reachable from $x$ under $f$
    typedef DistanceType<F> N;
    N n(0);
    while (x != y) {
        x = f(x);
        n = n + N(1);
    }
    return n;
}

void run() {}
