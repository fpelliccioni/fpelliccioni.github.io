@include all.cpp

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool not_all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !all(f, l, p);
}
