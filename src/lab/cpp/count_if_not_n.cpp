template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
DistanceType<I> count_if_not_n(I f, DistanceType<I> const n, P const p)
    pre(readable_counted_range(f, n))
    post(r: 0 <= r && r <= n)
{
    DistanceType<I> remaining = n;
    DistanceType<I> count = 0;
    while (remaining != 0) {
        if (!p(source(f))) ++count;
        f = successor(f);
        --remaining;
    }
    return count;
}
