// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && BidirectionalIterator<I0> && Readable<I1> && BidirectionalIterator<I1> && Writable<O> && BidirectionalIterator<O> && Relation<R, ValueType<I0>> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>>
triple<I0, I1, O> merge_copy_backward_n(I0 l_i0, DistanceType<I0> n_i0,
                           I1 l_i1, DistanceType<I1> n_i1, O l_o, R r) {
    // Precondition: see $\func{merge\_copy\_backward}$
    relation_source<I1, I0, R> rs(r);
    return combine_copy_backward_n(l_i0, n_i0, l_i1, n_i1, l_o, rs);
}

void run() {}
