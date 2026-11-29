// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && BidirectionalIterator<I0> && Readable<I1> && BidirectionalIterator<I1> && Writable<O> && BidirectionalIterator<O> && BinaryPredicate<R> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>> && SameAs<I0, InputType<R, 1>> && I1 = InputType<R, 0>
triple<I0, I1, O> combine_copy_backward_n(I0 l_i0, DistanceType<I0> n_i0,
                           I1 l_i1, DistanceType<I1> n_i1, O l_o, R r) {
    // Precondition: see $\func{combine\_copy\_backward}$
    typedef triple<I0, I1, O> Triple;
    while (true) {
        if (zero(n_i0)) {
            pair<I1, O> p = copy_backward_n(l_i1, n_i1, l_o);
            return Triple(l_i0, p.m0, p.m1);
        }
        if (zero(n_i1)) {
            pair<I0, O> p = copy_backward_n(l_i0, n_i0, l_o);
            return Triple(p.m0, l_i1, p.m1);
        }
        if (r(predecessor(l_i1), predecessor(l_i0))) {
            copy_backward_step(l_i0, l_o);
            n_i0 = predecessor(n_i0);
        } else {
            copy_backward_step(l_i1, l_o);
            n_i1 = predecessor(n_i1);
        }
    }
}

void run() {}
