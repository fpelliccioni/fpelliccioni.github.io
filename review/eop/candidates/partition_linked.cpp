template<typename I, typename S, typename P>
    requires ForwardLinker<S> && SameAs<I, IteratorType<S>> && UnaryPredicate<P, ValueType<I>>
lab::pair< lab::pair<I, I>, lab::pair<I, I> >
partition_linked(I f, I l, P p, S set_link) {
    // Precondition: $\property{bounded\_range}(f, l)$
    predicate_source<I, P> ps(p);
    return split_linked(f, l, ps, set_link);
}
