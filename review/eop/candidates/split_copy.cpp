// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O_f, typename O_t, typename P>
    requires Readable<I> && Iterator<I> && Writable<O_f> && Iterator<O_f> && Writable<O_t> && Iterator<O_t> && SameAs<ValueType<I>, ValueType<O_f>> && SameAs<ValueType<I>, ValueType<O_t>> && UnaryPredicate<P, I>
pair<O_f, O_t> split_copy(I f_i, I l_i, O_f f_f, O_t f_t,
                          P p) {
    // Precondition: see section 9.3 of Elements of Programming
    while (f_i != l_i)
        if (p(f_i)) copy_step(f_i, f_t);
        else        copy_step(f_i, f_f);
    return pair<O_f, O_t>(f_f, f_t);
}

void run() {}
