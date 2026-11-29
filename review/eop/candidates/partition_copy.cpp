// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O_f, typename O_t, typename P>
    requires Readable<I> && Iterator<I> && Writable<O_f> && Iterator<O_f> && Writable<O_t> && Iterator<O_t> && SameAs<ValueType<I>, ValueType<O_f>> && SameAs<ValueType<I>, ValueType<O_t>> && UnaryPredicate<P, ValueType<I>>
pair<O_f, O_t> partition_copy(I f_i, I l_i, O_f f_f, O_t f_t,
                              P p) {
    // Precondition: same as $\func{split\_copy}$
    predicate_source<I, P> ps(p);
    return split_copy(f_i, l_i, f_f, f_t, ps);
}

void run() {}
