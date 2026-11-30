template <Iterator I, typename Proc>
    requires Readable<I> && UnaryProcedure<Proc, ValueType<I>>
Proc for_each(I f, I l, Proc proc)
    pre(readable_bounded_range(f, l))
{
    // Postcondition: the returned procedure has processed each value of the range in order.
    while (f != l) {
        proc(source(f));
        f = successor(f);
    }
    return proc;
}
