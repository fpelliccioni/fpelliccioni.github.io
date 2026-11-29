// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && BidirectionalIterator<I> && Writable<O> && BidirectionalIterator<O> && SameAs<ValueType<I>, ValueType<O>>
O copy_backward(I f_i, I l_i, O l_o) {
    // Precondition: $\property{not\_overlapped\_backward}(f_i, l_i, l_o-(l_i-f_i), l_o)$
    while (f_i != l_i) copy_backward_step(l_i, l_o);
    return l_o;
}

void run() {}
