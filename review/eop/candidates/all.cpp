@include find_if_not.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(f, l, p);
}
