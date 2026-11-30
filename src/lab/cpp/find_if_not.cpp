template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
I find_if_not(I f, I l, P const p)
    pre(readable_bounded_range(f, l))
    post [first = f] (r: readable_bounded_range(first, r) && readable_bounded_range(r, l)
        && (r == l || !p(source(r)))
        && contracts::all_of(first, r, p))
{
    while (f != l && p(source(f)))
        f = successor(f);
    return f;
}
