// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && BidirectionalIterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>>
O reverse_copy(I f_i, I l_i, O f_o) {
    // Precondition: $\property{not\_overlapped}(f_i, l_i, f_o, f_o+(l_i-f_i))$
    while (f_i != l_i) reverse_copy_step(l_i, f_o);
    return f_o;
}

void run() {}
