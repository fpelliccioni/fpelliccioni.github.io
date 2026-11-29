// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires Transformation<F>
Domain<F> convergent_point(Domain<F> x0, Domain<F> x1, F f) {
    // Precondition: $(\exists n \in \func{DistanceType}(F))\,n \geq 0 \wedge f^n(x0) = f^n(x1)$
    while (x0 != x1) {
        x0 = f(x0);
        x1 = f(x1);
    }
    return x0;
}

void run() {}
