template <Iterator I>
    requires Readable<I> && EqualityComparable<ValueType<I>>
I find_not(I f, I l, ValueType<I> const& x)
    pre(readable_bounded_range(f, l))
    post [first = f] (r: readable_bounded_range(first, r) && readable_bounded_range(r, l)
        && (r == l || source(r) != x)
        && contracts::all_of(first, r, [&](auto const& v) { return v == x; }))
{
    while (f != l && source(f) == x)
        f = successor(f);
    return f;
}
