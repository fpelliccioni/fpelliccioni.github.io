@include find_if.cpp

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool none(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if(f, l, p);
}
