// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
I find_if_unguarded(I f, P p)
    post(r: p(source(r))) {
    // Precondition:
    // $(\exists l)\,\func{readable\_bounded\_range}(f, l) \wedge \func{some}(f, l, p)$
    while (!p(source(f))) f = successor(f);
    return f;
}

void run() {
    int const d[] = {1, 3, 5, 8};
    auto const result = find_if_unguarded(begin(d), even);
    auto const value = source(result);
}
