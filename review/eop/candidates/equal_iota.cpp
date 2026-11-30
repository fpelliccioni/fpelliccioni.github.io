template <ReadableIterator I>
    requires Integer<ValueType<I>>
bool equal_iota(I f, I l, ValueType<I> n = 0)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        if (source(f) != n) return false;
        n = successor(n);
        f = successor(f);
    }
    return true;
}
