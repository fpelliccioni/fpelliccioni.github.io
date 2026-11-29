// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && BidirectionalIterator<I> && UnaryPredicate<P, ValueType<I>>
I find_backward_if(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (l != f && !p(source(predecessor(l))))
        l = predecessor(l);
    return l;
}

void run() {
    int const d[] = {2, 3, 4, 7};
    auto const f = begin(d);
    auto const result = find_backward_if(f, end(d), even);
    if (!(result == f)) {
        auto const value = source(predecessor(result));
    }
}
