// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename F>
    requires Mutable<I> && IndexedIterator<I> && Transformation<F> && SameAs<I, Domain<F>>
I rotate_cycles(I f, I m, I l, F from) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge m \in [f, l]$
    // Precondition: $from$ is a from-permutation on $[f, l)$
    typedef DistanceType<I> N;
    N d = gcd<N, N>(m - f, l - m);
    while (count_down(d)) cycle_from(f + d, from);
    return f + (l - m);
}

void run() {}
