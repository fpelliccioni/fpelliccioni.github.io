template <Iterator I, typename P, Iterator J>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
J count_if(I f, I l, P p, J j)
    pre(readable_bounded_range(f, l)) {
    // Precondition: successor(j) is defined for each advance.
    while (f != l) {
        if (p(source(f))) j = successor(j);
        f = successor(f);
    }
    return j;
}

template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
DistanceType<I> count_if(I f, I l, P p)
    pre(readable_bounded_range(f, l))
    post [n = distance(f, l)] (r: 0 <= r && r <= n) {
    return count_if(f, l, p, DistanceType<I>{0});
}
