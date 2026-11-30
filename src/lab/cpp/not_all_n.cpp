template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
bool not_all_n(I f, DistanceType<I> n, P const p)
    pre(readable_counted_range(f, n))
{
    return !all_n(f, n, p);
}
