@include all.cpp

template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>
bool not_all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !all(f, l, p);
}
