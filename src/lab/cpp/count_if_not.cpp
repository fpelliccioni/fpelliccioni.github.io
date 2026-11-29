template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
DistanceType<I> count_if_not(I const first, I const l, P const p)
    pre(readable_bounded_range(first, l))
    post(r: 0 <= r && r <= distance(first, l))
{
    I f = first;
    DistanceType<I> count = 0;
    while (f != l) {
        if (!p(source(f))) ++count;
        f = successor(f);
    }
    return count;
}
