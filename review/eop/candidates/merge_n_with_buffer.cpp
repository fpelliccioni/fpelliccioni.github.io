// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B, typename R>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B> && SameAs<ValueType<I>, ValueType<B>> && Relation<R, ValueType<I>>
I merge_n_with_buffer(I f0, DistanceType<I> n0,
                      I f1, DistanceType<I> n1, B f_b, R r) {
    // Precondition: $\func{mergeable}(f_0, n_0, f_1, n_1, r)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, n_0)$
    copy_n(f0, n0, f_b);
    return merge_copy_n(f_b, n0, f1, n1, f0, r).m2;
}

void run() {}
