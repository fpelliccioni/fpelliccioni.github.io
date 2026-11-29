// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F, typename P>
    requires Transformation<F> && UnaryPredicate<P> && SameAs<Domain<F>, Domain<P>>
bool terminating(Domain<F> const& x, F f, P p) {
    // Precondition: $p(x) \Leftrightarrow \text{$f(x)$ is defined}$
    return !p(collision_point(x, f, p));
}

void run() {}
