template<typename I>
    requires Readable<I> && Iterator<I>
pair<I, DistanceType<I>> find_n(I f, DistanceType<I> n,
                                ValueType<I> const& x) {
    // Precondition: $\property{readable\_weak\_range}(f, n)$
    while (!zero(n) && source(f) != x) {
        n = predecessor(n);
        f = successor(f);
    }
    return pair<I, DistanceType<I>>(f, n);
}
