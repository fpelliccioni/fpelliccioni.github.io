template<typename I, typename P>
    requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
lab::pair<I, I> partition_stable_singleton(I f, P p) {
    // Precondition: $\property{readable\_bounded\_range}(f, \func{successor}(f))$
    I l = successor(f);
    if (!p(source(f))) f = l;
    return lab::pair<I, I>(f, l);
}
