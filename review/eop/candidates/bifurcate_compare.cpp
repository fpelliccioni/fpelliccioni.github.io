// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1, typename R>
    requires Readable<C0> && BidirectionalBifurcateCoordinate<C0> && Readable<C1> && BidirectionalBifurcateCoordinate<C1> && SameAs<ValueType<C0>, ValueType<C1>> && Relation<R, ValueType<C0>>
bool bifurcate_compare(C0 c0, C1 c1, R r) {
    // Precondition: $\property{readable\_tree}(c0) \wedge
    //                \property{readable\_tree}(c1) \wedge
    //                \property{weak\_ordering}(r)$
    if (empty(c1)) return false;
    if (empty(c0)) return true;
    C0 root0 = c0;
    visit v0 = pre;
    visit v1 = pre;
    while (true) {
        if (v0 == pre) {
            if (r(source(c0), source(c1))) return true;
            if (r(source(c1), source(c0))) return false;
        }
        traverse_step(v0, c0);
        traverse_step(v1, c1);
        if (v0 != v1) return v0 > v1;
        if (c0 == root0 && v0 == post) return false;
    }
}

void run() {}
