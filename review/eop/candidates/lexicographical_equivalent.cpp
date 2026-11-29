// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && SameAs<ValueType<I0>, ValueType<I1>> && Relation<R, ValueType<I0>>
bool lexicographical_equivalent(I0 f0, I0 l0, I1 f1, I1 l1, R r)
    pre(readable_bounded_range(f0, l0))
    pre(readable_bounded_range(f1, l1)) {
    // Precondition: $\property{equivalence}(r)$
    pair<I0, I1> p = find_mismatch(f0, l0, f1, l1, r);
    return p.m0 == l0 && p.m1 == l1;
}

void run() {}
