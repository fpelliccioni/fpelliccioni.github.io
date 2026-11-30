template <ReadableIterator I, Relation<ValueType<I>> R>
bool relation_preserving(I f, I l, R r)
    pre(readable_bounded_range(f, l)) {
    return l == find_adjacent_mismatch(f, l, r);
}
