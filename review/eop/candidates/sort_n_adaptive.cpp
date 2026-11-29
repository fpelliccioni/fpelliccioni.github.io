// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B, typename R>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B> && SameAs<ValueType<I>, ValueType<B>> && Relation<R, ValueType<I>>
I sort_n_adaptive(I f, DistanceType<I> n,
                  B f_b, DistanceType<B> n_b, R r) {
    // Precondition:
    // $\property{mutable\_counted\_range}(f, n) \wedge \property{weak\_ordering}(r)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, n_b)$
    DistanceType<I> h = half_nonnegative(n);
    if (zero(h)) return f + n;
    I m = sort_n_adaptive(f, h,     f_b, n_b, r);
          sort_n_adaptive(m, n - h, f_b, n_b, r);
    return merge_n_adaptive(f, h, m, n - h, f_b, n_b, r);
}

void run() {}
