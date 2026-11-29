// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B, typename R>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B> && SameAs<ValueType<I>, ValueType<B>> && Relation<R, ValueType<I>>
I merge_n_adaptive(I f0, DistanceType<I> n0,
                   I f1, DistanceType<I> n1,
                   B f_b, DistanceType<B> n_b, R r) {
    // Precondition: $\property{mergeable}(f_0, n_0, f_1, n_1, r)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, n_b)$
    typedef DistanceType<I> N;
    if (zero(n0) || zero(n1)) return f0 + n0 + n1;
    if (n0 <= N(n_b))
        return merge_n_with_buffer(f0, n0, f1, n1, f_b, r);
    I f0_0; I f0_1; I f1_0; I f1_1;
    N n0_0; N n0_1; N n1_0; N n1_1;
    if (n0 < n1) merge_n_step_0(
                            f0, n0, f1, n1, r,
                            f0_0, n0_0, f0_1, n0_1,
                            f1_0, n1_0, f1_1, n1_1);
    else         merge_n_step_1(
                            f0, n0, f1, n1, r,
                            f0_0, n0_0, f0_1, n0_1,
                            f1_0, n1_0, f1_1, n1_1);
           merge_n_adaptive(f0_0, n0_0, f0_1, n0_1,
                            f_b, n_b, r);
    return merge_n_adaptive(f1_0, n1_0, f1_1, n1_1,
                            f_b, n_b, r);
}

void run() {}
