// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>>
pair<I, O> copy_bounded(I f_i, I l_i, O f_o, O l_o) {
    // Precondition: $\property{not\_overlapped\_forward}(f_i, l_i, f_o, l_o)$
    while (f_i != l_i && f_o != l_o) copy_step(f_i, f_o);
    return pair<I, O>(f_i, f_o);
}

void run() {}
