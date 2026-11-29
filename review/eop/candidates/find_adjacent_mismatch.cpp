// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Readable<I> && Iterator<I> && Relation<R, ValueType<I>>
I find_adjacent_mismatch(I f, I l, R r)
    pre(readable_bounded_range(f, l)) {
    if (f == l) return l;
    ValueType<I> x = source(f);
    f = successor(f);
    while (f != l && r(x, source(f))) {
        x = source(f);
        f = successor(f);
    }
    return f;
}

void run() {}
