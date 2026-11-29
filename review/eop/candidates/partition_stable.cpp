// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
   requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>\>
I partition_stable(I f, I l, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    return partition_stable_n(f, l - f, p).m0;
}

void run() {}
