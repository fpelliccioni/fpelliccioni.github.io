template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
CountedSearchResult<I> find_if_n(I const first, DistanceType<I> const n, P const p)
    pre(readable_counted_range(first, n))
    post(r: readable_bounded_range(first, r.iterator))
    post(r: 0 <= r.remaining && r.remaining <= n
        && distance(first, r.iterator) == n - r.remaining)
{
    I f = first;
    DistanceType<I> remaining = n;
    while (remaining != 0 && !p(source(f))) {
        f = successor(f);
        --remaining;
    }
    return {f, remaining};
}
