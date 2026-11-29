// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires BifurcateCoordinate<C>
WeightType<C> height_recursive(C c) {
    // Precondition: $\property{tree}(c)$
    typedef WeightType<C> N;
    if (empty(c)) return N(0);
    N l(0);
    N r(0);
    if (has_left_successor(c))
        l = height_recursive(left_successor(c));
    if (has_right_successor(c))
        r = height_recursive(right_successor(c));
    return successor(max(l, r));
}

void run() {}
