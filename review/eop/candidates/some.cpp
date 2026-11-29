@include none.cpp

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool some(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !none(f, l, p);
}
