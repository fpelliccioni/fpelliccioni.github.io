template<typename I, typename P>
    requires Readable<I> && Iterator<I> && UnaryPredicate<P, ValueType<I>>
I find_if(I f, I l, P p)
{
    while (f != l && !p(source(f)))
        f = successor(f);
    return f;
}
