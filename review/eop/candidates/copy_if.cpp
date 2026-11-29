// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O, typename P>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>> && UnaryPredicate<P, ValueType<I>>
O copy_if(I f_i, I l_i, O f_t, P p) {
    // Precondition: same as for $\func{copy\_select}$
    predicate_source<I, P> ps(p);
    return copy_select(f_i, l_i, f_t, ps);
}

void run() {}
