// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B, typename R>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B> && SameAs<ValueType<I>, ValueType<B>> && Relation<R, ValueType<I>>
I sort_n_with_buffer(I f, DistanceType<I> n, B f_b, R r) {
    // Property:
    // $\property{mutable\_counted\_range}(f, n) \wedge \property{weak\_ordering}(r)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, \lceil n/2 \rceil)$
    DistanceType<I> h = half_nonnegative(n);
    if (zero(h)) return f + n;
    I m = sort_n_with_buffer(f, h,     f_b, r);
          sort_n_with_buffer(m, n - h, f_b, r);
    return merge_n_with_buffer(f, h, m, n - h, f_b, r);
}

void run() {}
