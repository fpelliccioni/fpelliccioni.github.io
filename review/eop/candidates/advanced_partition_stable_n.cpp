template<typename I, typename P>
    requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
lab::pair<I, I> advanced_partition_stable_n(I f, DistanceType<I> n, P p) {
    typedef underlying_iterator<I> U;
    lab::pair<U, U> tmp = partition_stable_n(U(f), n,
                                        underlying_predicate<P>(p));
    return lab::pair<I, I>(original(tmp.m0), original(tmp.m1));
}
