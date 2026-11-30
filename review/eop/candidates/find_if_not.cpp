template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
I find_if_not(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (f != l && p(source(f)))
        f = successor(f);
    return f;
}
