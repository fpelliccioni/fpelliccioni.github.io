// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && Writable<O> && Iterator<O> && Relation<R, ValueType<I0>> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>>
O merge_copy(I0 f_i0, I0 l_i0, I1 f_i1, I1 l_i1, O f_o, R r) {
    // Precondition: in addition to that for $\func{combine\_copy}$:
    // \hspace*{1em} $\property{weak\_ordering}(r) \wedge {}$
    // \hspace*{1em} $\func{increasing\_range}(f_{i_0}, l_{i_0}, r) \wedge
    //                \property{increasing\_range}(f_{i_1}, l_{i_1}, r)$
    relation_source<I1, I0, R> rs(r);
    return combine_copy(f_i0, l_i0, f_i1, l_i1, f_o, rs);
}

void run() {}
