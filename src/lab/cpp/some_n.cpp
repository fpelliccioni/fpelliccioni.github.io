template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
bool some_n(I f, DistanceType<I> n, P const p)
    pre(readable_counted_range(f, n))
{
    return !none_n(f, n, p);
}
