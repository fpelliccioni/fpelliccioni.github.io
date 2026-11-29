// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O, typename P>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>> && UnaryPredicate<P, I>
O copy_select(I f_i, I l_i, O f_t, P p) {
    // Precondition: $\property{not\_overlapped\_forward}(f_i, l_i, f_t, f_t+n_t)$
    // where $n_t$ is an upper bound for the number of iterators satisfying $p$
    while (f_i != l_i)
        if (p(f_i)) copy_step(f_i, f_t);
        else f_i = successor(f_i);
    return f_t;
}

void run() {}
