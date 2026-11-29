template<typename I, typename P>
    requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
lab::pair<I, I> partition_stable_n_nonempty(I f, DistanceType<I> n,
                                       P p) {
    // Precondition: $\property{mutable\_counted\_range}(f, n) \wedge n > 0$
    if (one(n)) return partition_stable_singleton(f, p);
    DistanceType<I> h = half_nonnegative(n);
    lab::pair<I, I> x = partition_stable_n_nonempty(f, h, p);
    lab::pair<I, I> y = partition_stable_n_nonempty(x.m1, n - h, p);
    return combine_ranges(x, y);
}
