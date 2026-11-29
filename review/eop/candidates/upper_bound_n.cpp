// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Readable<I> && ForwardIterator<I> && Relation<R, ValueType<I>>
I upper_bound_n(I f, DistanceType<I> n,
                ValueType<I> const& a, R r) {
    // Precondition:
    // $\property{weak\_ordering(r)} \wedge \property{increasing\_counted\_range}(f, n, r)$
    upper_bound_predicate<R> p(a, r);
    return partition_point_n(f, n, p);
}

void run() {}
