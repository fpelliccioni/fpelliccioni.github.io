// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool partitioned(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(find_if(f, l, p), l, p);
}

void run() {}
