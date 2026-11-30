template <Mutable I, typename P>
   requires ForwardIterator<I> && UnaryPredicate<P, ValueType<I>\>
I partition_stable(I f, I l, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    return partition_stable_n(f, l - f, p).m0;
}
