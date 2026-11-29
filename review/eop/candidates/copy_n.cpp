// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O, typename N>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>> && Integer<N>
pair<I, O> copy_n(I f_i, N n, O f_o) {
    // Precondition: $\property{not\_overlapped\_forward}(f_i, f_i+n, f_o, f_o+n)$
    while (count_down(n)) copy_step(f_i, f_o);
    return pair<I, O>(f_i, f_o);
}

void run() {}
