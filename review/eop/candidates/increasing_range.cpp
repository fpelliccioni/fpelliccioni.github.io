template <ReadableIterator I, Relation<ValueType<I>> R>
bool increasing_range(I f, I l, R r) {
    // Precondition:
    // $\func{readable\_bounded\_range}(f, l) \wedge \func{weak\_ordering}(r)$
    return relation_preserving(
        f, l,
        complement_of_converse<R>(r));
}
