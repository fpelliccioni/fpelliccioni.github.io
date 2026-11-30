template <Iterator I>
    requires Readable<I> && EqualityComparable<ValueType<I>>
CountedSearchResult<I> find_n(I f, DistanceType<I> const n, ValueType<I> const& x)
    pre(readable_counted_range(f, n))
    post [first = f] (r: readable_bounded_range(first, r.iterator)
        && 0 <= r.remaining && r.remaining <= n
        && distance(first, r.iterator) == n - r.remaining)
{
    DistanceType<I> remaining = n;
    while (remaining != 0 && source(f) != x) {
        f = successor(f);
        --remaining;
    }
    return {f, remaining};
}
