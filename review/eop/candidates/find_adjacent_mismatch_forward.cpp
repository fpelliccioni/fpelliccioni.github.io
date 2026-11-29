// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Readable<I> && ForwardIterator<I> && Relation<R, ValueType<I>>
I find_adjacent_mismatch_forward(I f, I l, R r)
    pre(readable_bounded_range(f, l)) {
    if (f == l) return l;
    I t;
    do {
        t = f;
        f = successor(f);
    } while (f != l && r(source(t), source(f)));
    return f;
}

void run() {}
