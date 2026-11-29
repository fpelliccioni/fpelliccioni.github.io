template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
bool none(I const f, I const l, P const p)
    pre(readable_bounded_range(f, l))
    post(r: r == contracts::none_of(f, l, p))
{
    return l == find_if(f, l, p);
}
