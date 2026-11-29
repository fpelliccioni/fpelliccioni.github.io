// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename F>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && SameAs<ValueType<I0>, ValueType<I1>> && Comparator3Way<F> && SameAs<ValueType<I0>, Domain<F>>
int lexicographical_compare_3way(I0 f0, I0 l0, I1 f1, I1 l1, F comp)
    pre(readable_bounded_range(f0, l0))
    pre(readable_bounded_range(f1, l1)) {
    // Precondition: $\property{three\_way\_compare}(comp)$
    while (true) {
        if (f0 == l0)
            if (f1 == l1) return 0;
            else return 1;
        if (f1 == l1) return -1;
        int tmp = comp(source(f0), source(f1));
        if (tmp != 0) return tmp;
        f0 = successor(f0);
        f1 = successor(f1);
    }
}

void run() {}
