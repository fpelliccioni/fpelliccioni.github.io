// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires EmptyLinkedBifurcateCoordinate<C>
WeightType<C> weight_rotating(C c) {
    // Precondition: $\property{tree}(c)$
    typedef WeightType<C> N;
    return traverse_rotating(c, counter<C, N>()).n / N(3);
}

void run() {}
