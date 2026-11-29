// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires BidirectionalBifurcateCoordinate<C>
WeightType<C> height(C c) {
    // Precondition: $\property{tree}(c)$
    typedef WeightType<C> N;
    if (empty(c)) return N(0);
    C root = c;
    visit v = pre;
    N n(1); // Invariant: $n$ is max of height of $\type{pre}$ visits so far
    N m(1); // Invariant: $m$ is height of current $\type{pre}$ visit
    do {
        m = (m - N(1)) + N(traverse_step(v, c) + 1);
        n = max(n, m);
    } while (c != root || v != post);
    return n;
}

void run() {}
