template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
bool none_n(I f, DistanceType<I> n, P const p)
    pre(readable_counted_range(f, n))
{
    return find_if_n(f, n, p).remaining == 0;
}
