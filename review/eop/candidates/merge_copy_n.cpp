// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && Writable<O> && Iterator<O> && Relation<R, ValueType<I0>> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>>
triple<I0, I1, O> merge_copy_n(I0 f_i0, DistanceType<I0> n_i0,
                               I1 f_i1, DistanceType<I1> n_i1,
                               O o, R r) {
    // Precondition: see $\func{merge\_copy}$
    relation_source<I1, I0, R> rs(r);
    return combine_copy_n(f_i0, n_i0, f_i1, n_i1, o, rs);
}

void run() {}
