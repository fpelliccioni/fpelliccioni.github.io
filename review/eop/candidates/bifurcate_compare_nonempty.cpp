// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1, typename F>
    requires Readable<C0> && BifurcateCoordinate<C0> && Readable<C1> && BifurcateCoordinate<C1> && SameAs<ValueType<C0>, ValueType<C1>> && Comparator3Way<F> && SameAs<ValueType<I0>, Domain<F>>
int bifurcate_compare_nonempty(C0 c0, C1 c1, F comp) {
    // Precondition: $\property{readable\_tree}(c0) \wedge \property{readable\_tree}(c1)$
    // Precondition: $\neg \func{empty}(c0) \wedge \neg \func{empty}(c1)$
    // Precondition: $\property{three\_way\_compare}(comp)$
    int tmp = comp(source(c0), source(c1));
    if (tmp != 0) return tmp;
    if (has_left_successor(c0))
        if (has_left_successor(c1)) {
            tmp = bifurcate_compare_nonempty(left_successor(c0), left_successor(c1),
                                             comp);
            if (tmp != 0) return tmp;
        } else return -1;
    else if (has_left_successor(c1)) return 1;
    if (has_right_successor(c0))
        if (has_right_successor(c1)) {
            tmp = bifurcate_compare_nonempty(right_successor(c0), right_successor(c1),
                                             comp);
            if (tmp != 0) return tmp;
        } else return -1;
    else if (has_right_successor(c1)) return 1;
    return 0;
}

void run() {}
