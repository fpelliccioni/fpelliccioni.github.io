template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool partitioned_at_point(I f, I m, I l, P p) {
    // Precondition: $\property{readable\_bounded\_range}(f, l) \wedge m \in [f, l]$
    return none(f, m, p) && all(m, l, p);
}
