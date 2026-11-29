// Copyright (c) 2009 Alexander Stepanov and Paul McJones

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

void run() {
    int const d[] = {3, 7, 11, 7, 13};
    auto const [result, remaining] = find_n(begin(d), size(d), 7);
    if (!(remaining == 0)) {
        auto const value = source(result);
    }
}
