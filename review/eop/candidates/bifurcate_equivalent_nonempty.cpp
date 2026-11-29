// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C0, typename C1, typename R>
    requires Readable<C0> && BifurcateCoordinate<C0> && Readable<C1> && BifurcateCoordinate<C1> && SameAs<ValueType<C0>, ValueType<C1>> && Relation<R, ValueType<C0>>
bool bifurcate_equivalent_nonempty(C0 c0, C1 c1, R r) {
    // Precondition: $\property{readable\_tree}(c0) \wedge \property{readable\_tree}(c1)$
    // Precondition: $\neg \func{empty}(c0) \wedge \neg \func{empty}(c1)$
    // Precondition: $\property{equivalence}(r)$
    if (!r(source(c0), source(c1))) return false;
    if (has_left_successor(c0))
        if (has_left_successor(c1)) {
            if (!bifurcate_equivalent_nonempty(
                  left_successor(c0), left_successor(c1), r))
                return false;
        } else return false;
    else if (has_left_successor(c1)) return false;
    if (has_right_successor(c0))
        if (has_right_successor(c1)) {
            if (!bifurcate_equivalent_nonempty(
                  right_successor(c0), right_successor(c1), r))
                return false;
        } else return false;
    else if (has_right_successor(c1)) return false;
    return true;
}

void run() {}
