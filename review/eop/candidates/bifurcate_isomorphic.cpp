// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1>
    requires BidirectionalBifurcateCoordinate<C0> && BidirectionalBifurcateCoordinate<C1>
bool bifurcate_isomorphic(C0 c0, C1 c1) {
    // Precondition: $\property{tree}(c0) \wedge \property{tree}(c1)$
    if (empty(c0)) return empty(c1);
    if (empty(c1)) return false;
    C0 root0 = c0;
    visit v0 = pre;
    visit v1 = pre;
    while (true) {
        traverse_step(v0, c0);
        traverse_step(v1, c1);
        if (v0 != v1) return false;
        if (c0 == root0 && v0 == post) return true;
    }
}

void run() {}
