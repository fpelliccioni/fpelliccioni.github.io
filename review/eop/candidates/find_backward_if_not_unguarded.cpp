// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && BidirectionalIterator<I> && UnaryPredicate<P, ValueType<I>>
I find_backward_if_not_unguarded(I l, P p)
    post(r: !p(source(r))) {
    // Precondition:
    // $(\exists f \in I)\,\property{readable\_bounded\_range}(f, l) \wedge \property{not\_all}(f, l, p)$
    do l = predecessor(l); while (p(source(l)));
    return l;
}

void run() {
    int const d[] = {1, 7, 4, 8};
    auto const result = find_backward_if_not_unguarded(end(d), even);
    auto const value = source(result);
}
