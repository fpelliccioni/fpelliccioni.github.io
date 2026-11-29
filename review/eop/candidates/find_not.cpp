// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Readable<I> && Iterator<I>
I find_not(I f, I l, ValueType<I> const& x)
    pre(readable_bounded_range(f, l)) {
    while (f != l && source(f) == x) f = successor(f);
    return f;
}

void run() {
    int const d[] = {7, 7, 11, 7};
    auto const result = find_not(begin(d), end(d), 7);
    if (!(result == end(d))) {
        auto const value = source(result);
    }
}
