// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O_f, typename O_t, typename P>
    requires Readable<I> && Iterator<I> && Writable<O_f> && Iterator<O_f> && Writable<O_t> && Iterator<O_t> && SameAs<ValueType<I>, ValueType<O_f>> && SameAs<ValueType<I>, ValueType<O_t>> && UnaryPredicate<P, ValueType<I>>
pair<O_f, O_t> partition_copy_n(I f_i, DistanceType<I> n,
                                O_f f_f, O_t f_t,
                                P p) {
    // Precondition: see $\func{partition_copy}$
    predicate_source<I, P> ps(p);
    return split_copy_n(f_i, n, f_f, f_t, ps);
}

void run() {}
