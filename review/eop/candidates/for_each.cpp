template <ReadableIterator I, UnaryProcedure<ValueType<I>> Proc>
Proc for_each(I f, I l, Proc proc)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        proc(source(f));
        f = successor(f);
    }
    return proc;
}
