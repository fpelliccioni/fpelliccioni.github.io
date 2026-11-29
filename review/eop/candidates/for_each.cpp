template<typename I, typename Proc>
    requires Readable<I> && Iterator<I> && UnaryProcedure<Proc, ValueType<I>>
Proc for_each(I f, I l, Proc proc)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        proc(source(f));
        f = successor(f);
    }
    return proc;
}
