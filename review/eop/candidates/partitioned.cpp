template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool partitioned(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(find_if(f, l, p), l, p);
}
