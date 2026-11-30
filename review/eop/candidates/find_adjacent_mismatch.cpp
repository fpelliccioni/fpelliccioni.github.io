template <ReadableIterator I, Relation<ValueType<I>> R>
I find_adjacent_mismatch(I f, I l, R r)
    pre(readable_bounded_range(f, l)) {
    if (f == l) return l;
    ValueType<I> x = source(f);
    f = successor(f);
    while (f != l && r(x, source(f))) {
        x = source(f);
        f = successor(f);
    }
    return f;
}
