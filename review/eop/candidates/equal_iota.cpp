// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Readable<I> && Iterator<I> && Integer<ValueType<I>>
bool equal_iota(I f, I l, ValueType<I> n = 0)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        if (source(f) != n) return false;
        n = successor(n);
        f = successor(f);
    }
    return true;
}

void run() {}
