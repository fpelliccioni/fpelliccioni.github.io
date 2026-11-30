template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
DistanceType<I> count_if_not(I f, I l, P p)
    pre(readable_bounded_range(f, l))
    post [n = distance(f, l)] (r: 0 <= r && r <= n)
{
    DistanceType<I> count = 0;
    while (f != l) {
        if (!p(source(f))) ++count;
        f = successor(f);
    }
    return count;
}
