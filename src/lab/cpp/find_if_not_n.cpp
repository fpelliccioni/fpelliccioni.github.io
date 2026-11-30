template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
CountedSearchResult<I> find_if_not_n(I f, DistanceType<I> n, P const p)
    pre(readable_counted_range(f, n))
{
    return find_if_n(f, n, [&](auto const& value) { return !p(value); });
}
