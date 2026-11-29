// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
I find_if(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (f != l && !p(source(f))) f = successor(f);
    return f;
}

// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool none(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if(f, l, p);
}

// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
bool some(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return !none(f, l, p);
}

void run() {
    int const d[] = {1, 2, 3};
    auto const [f, l] = rng(d);
    auto const result = some(f, l, even);
}
