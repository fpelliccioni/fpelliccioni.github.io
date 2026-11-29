// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Mutable<I> && ForwardIterator<I> && Relation<R, ValueType<I>>
I sort_n(I f, DistanceType<I> n, R r) {
    // Precondition:
    // $\property{mutable\_counted\_range}(f, n) \wedge \property{weak\_ordering}(r)$
    temporary_buffer<ValueType<I>> b(half_nonnegative(n));
    return sort_n_adaptive(f, n, begin(b), size(b), r);
}

void run() {}
