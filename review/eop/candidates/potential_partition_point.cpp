template <Readable I, typename P>
    requires ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
I potential_partition_point(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return count_if_not(f, l, p, f);
}
