template<typename I>
    requires Readable<I> && Iterator<I>
I find(I f, I l, ValueType<I> const& x)
    pre(readable_bounded_range(f, l)) {
    while (f != l && source(f) != x) f = successor(f);
    return f;
}
