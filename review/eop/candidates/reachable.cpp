// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires BidirectionalBifurcateCoordinate<C>
bool reachable(C x, C y) {
    // Precondition: $\property{tree}(x)$
    if (empty(x)) return false;
    C root = x;
    visit v = pre;
    do {
        if (x == y) return true;
        traverse_step(v, x);
    } while (x != root || v != post);
    return false;
}

void run() {}
