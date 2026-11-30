template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
bool all(I const f, I const l, P const p)
    pre(readable_bounded_range(f, l))
{
    return l == find_if_not(f, l, p);
}
