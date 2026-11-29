// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1>
    requires Readable<C0> && BidirectionalBifurcateCoordinate<C0> && Readable<C1> && BidirectionalBifurcateCoordinate<C1>
bool bifurcate_shape_compare(C0 c0, C1 c1) {
    // Precondition: $\property{readable\_tree}(c0) \wedge
    //                \property{readable\_tree}(c1)
    return bifurcate_compare(c0, c1, always_false<ValueType<C0>>());
}

void run() {}
