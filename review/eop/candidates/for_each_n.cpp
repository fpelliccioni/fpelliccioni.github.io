template<typename I, typename Proc>
    requires Readable<I> && Iterator<I> && Procedure<Proc> && (Arity<Proc> == 1) && SameAs<ValueType<I>, InputType<Proc, 0>>
lab::pair<Proc, I> for_each_n(I f, DistanceType<I> n, Proc proc) {
    // Precondition: $\property{readable\_weak\_range}(f, n)$
    while (!zero(n)) {
        n = predecessor(n);
        proc(source(f));
        f = successor(f);
    }
    return lab::pair<Proc, I>(proc, f);
}
