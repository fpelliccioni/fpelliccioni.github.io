// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Readable<I> && Iterator<I>
I find(I f, I l, ValueType<I> const& x)
    pre(readable_bounded_range(f, l)) {
    while (f != l && source(f) != x) f = successor(f);
    return f;
}

void run() {
    int const s[] = {'H', 'e', 'l', 'l', 'o', ',', ' ', 'W', 'o', 'r', 'l', 'd', '!'};
    auto const l = end(s);
    auto const target = 'W';
    auto const result = find(begin(s), l, target);
    if (!(result == l)) {
        auto const value = source(result);
    }
}
