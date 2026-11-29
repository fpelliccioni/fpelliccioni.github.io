// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename S, typename R>
    requires Readable<I> && ForwardLinker<S> && SameAs<I, IteratorType<S>> && Relation<R, ValueType<I>>
pair<I, I> sort_linked_nonempty_n(I f, DistanceType<I> n,
                                  R r, S set_link) {
    // Precondition: $\property{counted\_range}(f, n) \wedge
    //                n > 0 \wedge \func{weak\_ordering}(r)$
    typedef DistanceType<I> N;
    typedef pair<I, I> P;
    if (n == N(1)) return P(f, successor(f));
    N h = half_nonnegative(n);
    P p0 = sort_linked_nonempty_n(f, h, r, set_link);
    P p1 = sort_linked_nonempty_n(p0.m1, n - h, r, set_link);
    return merge_linked_nonempty(p0.m0, p0.m1,
                                 p1.m0, p1.m1, r, set_link);
}

void run() {}
