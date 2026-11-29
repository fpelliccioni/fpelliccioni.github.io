// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Mutable<I> && ForwardIterator<I> && Relation<R, ValueType<I>>
I advanced_sort_n(I f, DistanceType<I> n, R r) {
    // Precondition: $\property{mutable\_counted\_range}(f, n) \wedge \property{weak\_ordering}(r)$
    temporary_buffer<UnderlyingType<ValueType<I>>> b(half_nonnegative(n));
    return original(sort_n_adaptive(underlying_iterator<I>(f), n,
                                    begin(b), size(b),
                                    underlying_relation<R>(r)));
}

void run() {}
