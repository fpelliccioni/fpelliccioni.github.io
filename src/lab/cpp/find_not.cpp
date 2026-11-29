template<Iterator I>
    requires Readable<I> && EqualityComparable<ValueType<I>>
I find_not(I const first, I const l, ValueType<I> const& x)
    pre(readable_bounded_range(first, l))
    post(r: readable_bounded_range(first, r) && readable_bounded_range(r, l))
    post(r: r == l || source(r) != x)
    post(r: contracts::all_of(first, r, [&](auto const& v) { return v == x; }))
{
    I f = first;
    while (f != l && source(f) == x)
        f = successor(f);
    return f;
}
