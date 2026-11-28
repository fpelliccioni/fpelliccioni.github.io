template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
I find_if_not(I f, I l, P p) {
    while (f != l && p(source(f)))
        f = successor(f);
    return f;
}
