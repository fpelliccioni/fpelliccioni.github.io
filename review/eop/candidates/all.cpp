// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(f, l, p);
}

void run() {}
