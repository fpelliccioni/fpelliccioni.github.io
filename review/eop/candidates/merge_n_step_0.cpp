// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Mutable<I> && ForwardIterator<I> && Relation<R, ValueType<I>>
void merge_n_step_0(I f0, DistanceType<I> n0,
                    I f1, DistanceType<I> n1, R r,
                    I& f0_0, DistanceType<I>& n0_0,
                    I& f0_1, DistanceType<I>& n0_1,
                    I& f1_0, DistanceType<I>& n1_0,
                    I& f1_1, DistanceType<I>& n1_1) {
    // Precondition: $\property{mergeable}(f_0, n_0, f_1, n_1, r)$
    f0_0 = f0;
    n0_0 = half_nonnegative(n0);
    f0_1 = f0_0 + n0_0;
    f1_1 = lower_bound_n(f1, n1, source(f0_1), r);
    f1_0 = rotate(f0_1, f1, f1_1);
    n0_1 = f1_0 - f0_1;
    f1_0 = successor(f1_0);
    n1_0 = predecessor(n0 - n0_0);
    n1_1 = n1 - n0_1;
}

void run() {}
