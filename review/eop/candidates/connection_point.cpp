// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F, typename P>
    requires Transformation<F> && UnaryPredicate<P> && SameAs<Domain<F>, Domain<P>>
Domain<F> connection_point(Domain<F> const& x, F f, P p) {
    // Precondition: $p(x) \Leftrightarrow \text{$f(x)$ is defined}$
    Domain<F> y = collision_point(x, f, p);
    if (!p(y)) return y;
    return convergent_point(x, f(y), f);
}

void run() {}
