@include find_if_not_n.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool all_n(I f, DistanceType<I> n, P p)
    pre(readable_counted_range(f, n)) {
    return find_if_not_n(f, n, p).remaining == 0;
}
