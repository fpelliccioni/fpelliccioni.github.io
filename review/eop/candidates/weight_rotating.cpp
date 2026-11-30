template<typename C>
    requires EmptyLinkedBifurcateCoordinate<C>
WeightType<C> weight_rotating(C c) {
    // Precondition: $\property{tree}(c)$
    using N = WeightType<C>;
    return traverse_rotating(c, counter<C, N>()).n / N(3);
}
