template <ReadableIterator I, UnaryPredicate<ValueType<I>> P, Iterator J>
J count_if_not(I f, I l, P p, J j)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        if (!p(source(f))) j = successor(j);
        f = successor(f);
    }
    return j;
}

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
DistanceType<I> count_if_not(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return count_if_not(f, l, p, DistanceType<I>(0));
}
