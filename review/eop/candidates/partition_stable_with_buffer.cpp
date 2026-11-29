// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B, typename P>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B> && SameAs<ValueType<I>, ValueType<B>> && UnaryPredicate<P, ValueType<I>>
I partition_stable_with_buffer(I f, I l, B f_b, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, l-f)$
    pair<I, B> x = partition_copy(f, l, f, f_b, p);
    copy(f_b, x.m1, x.m0);
    return x.m0;
}

void run() {}
