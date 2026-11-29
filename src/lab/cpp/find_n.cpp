template<Iterator I>
    requires Readable<I> && EqualityComparable<ValueType<I>>
CountedSearchResult<I> find_n(I const first, DistanceType<I> const n, ValueType<I> const& x)
    pre(readable_counted_range(first, n))
    post(r: readable_bounded_range(first, r.iterator))
    post(r: 0 <= r.remaining && r.remaining <= n
        && distance(first, r.iterator) == n - r.remaining)
{
    I f = first;
    DistanceType<I> remaining = n;
    while (remaining != 0 && source(f) != x) {
        f = successor(f);
        --remaining;
    }
    return {f, remaining};
}
