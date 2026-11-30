@include none.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool some(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !none(f, l, p);
}
