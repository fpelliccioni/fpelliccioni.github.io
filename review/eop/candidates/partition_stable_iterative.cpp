// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
I partition_stable_iterative(I f, I l, P p) {
    // Precondition: $\property{bounded\_range}(f, l) \wedge l - f < 2^{64}$
    return reduce_balanced(
        f, l,
        combine_ranges<I>,
        partition_trivial<I, P>(p),
        pair<I, I>(f, f)
      ).m0;
}

void run() {}
