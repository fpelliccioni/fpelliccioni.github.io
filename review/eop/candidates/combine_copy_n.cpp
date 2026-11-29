// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && Writable<O> && Iterator<O> && BinaryPredicate<R> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>> && SameAs<I0, InputType<R, 1>> && I1 = InputType<R, 0>
triple<I0, I1, O> combine_copy_n(I0 f_i0, DistanceType<I0> n_i0,
                                 I1 f_i1, DistanceType<I1> n_i1,
                                 O f_o, R r) {
    // Precondition: see $\func{combine_copy}$
    typedef triple<I0, I1, O> Triple;
    while (true) {
        if (zero(n_i0)) {
            pair<I1, O> p = copy_n(f_i1, n_i1, f_o);
            return Triple(f_i0, p.m0, p.m1);
        }
        if (zero(n_i1)) {
            pair<I0, O> p = copy_n(f_i0, n_i0, f_o);
            return Triple(p.m0, f_i1, p.m1);
        }
        if (r(f_i1, f_i0)) {
            copy_step(f_i1, f_o);
            n_i1 = predecessor(n_i1);
        } else             {
            copy_step(f_i0, f_o);
            n_i0 = predecessor(n_i0);
        }
    }
}

void run() {}
