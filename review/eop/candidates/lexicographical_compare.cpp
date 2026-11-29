// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && SameAs<ValueType<I0>, ValueType<I1>> && Relation<R, ValueType<I0>>
bool lexicographical_compare(I0 f0, I0 l0, I1 f1, I1 l1, R r)
    pre(readable_bounded_range(f0, l0))
    pre(readable_bounded_range(f1, l1)) {
    // Precondition: $\property{weak\_ordering}(r)$
    while (true) {
        if (f1 == l1) return false;
        if (f0 == l0) return true;
        if (r(source(f0), source(f1))) return true;
        if (r(source(f1), source(f0))) return false;
        f0 = successor(f0);
        f1 = successor(f1);
    }
}

void run() {
    int const left[] = {9, 7, 1};
    int const right[] = {9, 5, 8};
    auto const before = lexicographical_compare(begin(left), end(left), begin(right), end(right), [](auto l, auto r) { return l > r; });
}
