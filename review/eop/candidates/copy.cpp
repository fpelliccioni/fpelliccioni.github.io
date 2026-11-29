// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>>
O copy(I f_i, I l_i, O f_o) {
    // Precondition:
    // $\property{not\_overlapped\_forward}(f_i, l_i, f_o, f_o + (l_i - f_i))$
    while (f_i != l_i) copy_step(f_i, f_o);
    return f_o;
}

void run() {}
