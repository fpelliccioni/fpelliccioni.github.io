template <Readable I, typename R>
    requires ForwardIterator<I> && Relation<R, ValueType<I>>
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
