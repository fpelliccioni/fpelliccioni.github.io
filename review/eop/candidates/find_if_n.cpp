template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
CountedSearchResult<I> find_if_n(I f, DistanceType<I> const n, P p)
    pre(readable_counted_range(f, n))
    post [first = f] (r: readable_bounded_range(first, r.iterator)
        && 0 <= r.remaining && r.remaining <= n
        && distance(first, r.iterator) == n - r.remaining) {
    DistanceType<I> remaining = n;
    while (remaining != 0 && !p(source(f))) {
        f = successor(f);
        --remaining;
    }
    return {f, remaining};
}
