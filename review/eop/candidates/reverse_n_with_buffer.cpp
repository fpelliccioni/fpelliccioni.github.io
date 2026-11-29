// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && BidirectionalIterator<B> && SameAs<ValueType<I>, ValueType<B>>
I reverse_n_with_buffer(I f_i, DistanceType<I> n, B f_b) {
    // Precondition: $\property{mutable\_counted\_range}(f_i, n)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, n)$
    return reverse_copy(f_b, copy_n(f_i, n, f_b).m1, f_i);
}

void run() {}
