// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires BidirectionalBifurcateCoordinate<C>
WeightType<C> weight(C c) {
    // Precondition: $\property{tree}(c)$
    typedef WeightType<C> N;
    if (empty(c)) return N(0);
    C root = c;
    visit v = pre;
    N n(1); // Invariant: $n$ is count of $\type{pre}$ visits so far
    do {
        traverse_step(v, c);
        if (v == pre) n = successor(n);
    } while (c != root || v != post);
    return n;
}

void run() {}
