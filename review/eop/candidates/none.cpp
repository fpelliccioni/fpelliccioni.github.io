@include find_if.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool none(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if(f, l, p);
}
