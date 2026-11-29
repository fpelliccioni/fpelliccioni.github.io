// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1>
    requires Readable<C0> && BidirectionalBifurcateCoordinate<C0> && Readable<C1> && BidirectionalBifurcateCoordinate<C1> && SameAs<ValueType<C0>, ValueType<C1>>
bool bifurcate_equal(C0 c0, C1 c1) {
    return bifurcate_equivalent(c0, c1, equal<ValueType<C0>>());
}

void run() {}
