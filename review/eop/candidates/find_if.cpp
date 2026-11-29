// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
I find_if(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (f != l && !p(source(f))) f = successor(f);
    return f;
}

void run() {
    int const d[] = {1, 3, 8, 5, 6};
    auto const l = end(d);
    auto const result = find_if(begin(d), l, even);
    if (!(result == l)) {
        auto const value = source(result);
    }
}
