// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
pair<I, I> partition_stable_singleton(I f, P p) {
    // Precondition: $\property{readable\_bounded\_range}(f, \func{successor}(f))$
    I l = successor(f);
    if (!p(source(f))) f = l;
    return pair<I, I>(f, l);
}

void run() {}
