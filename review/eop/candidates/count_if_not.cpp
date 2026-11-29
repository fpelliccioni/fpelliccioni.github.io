// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P, typename J>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>> && Iterator<J>
J count_if_not(I f, I l, P p, J j)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        if (!p(source(f))) j = successor(j);
        f = successor(f);
    }
    return j;
}

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
DistanceType<I> count_if_not(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return count_if_not(f, l, p, DistanceType<I>(0));
}

void run() {
    int const d[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    auto const [f, l] = rng(d);
    auto const n = count_if_not(f, l, even);
}
