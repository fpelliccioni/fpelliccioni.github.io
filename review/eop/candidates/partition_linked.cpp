// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename S, typename P>
    requires ForwardLinker<S> && SameAs<I, IteratorType<S>> && UnaryPredicate<P, ValueType<I>>
pair< pair<I, I>, pair<I, I> >
partition_linked(I f, I l, P p, S set_link) {
    // Precondition: $\property{bounded\_range}(f, l)$
    predicate_source<I, P> ps(p);
    return split_linked(f, l, ps, set_link);
}

void run() {}
