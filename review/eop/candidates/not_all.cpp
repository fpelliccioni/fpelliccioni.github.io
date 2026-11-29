template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
I find_if_not(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (f != l && p(source(f)))
        f = successor(f);
    return f;
}

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(f, l, p);
}

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool not_all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !all(f, l, p);
}
