template <Iterator I>
    requires Readable<I> && EqualityComparable<ValueType<I>>
CountedSearchResult<I> find_not_n(I f, DistanceType<I> n, ValueType<I> const& x)
    pre(readable_counted_range(f, n))
{
    return find_if_n(f, n, [&](auto const& value) { return value != x; });
}
