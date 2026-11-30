@include find_if_n.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
CountedSearchResult<I> find_if_not_n(I f, DistanceType<I> n, P p)
    pre(readable_counted_range(f, n)) {
    return find_if_n(f, n, [&](auto const& value) { return !p(value); });
}
