template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
I find_if(I const first, I const l, P const p)
    pre(readable_bounded_range(first, l))
    post(r: readable_bounded_range(first, r) && readable_bounded_range(r, l))
    post(r: r == l || p(source(r)))
    post(r: contracts::all_of(first, r, [&](auto const& v) { return !p(v); }))
{
    I f = first;
    while (f != l && !p(source(f)))
        f = successor(f);
    return f;
}
