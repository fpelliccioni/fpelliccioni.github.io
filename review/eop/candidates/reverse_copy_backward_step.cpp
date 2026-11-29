// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && Iterator<I> && Writable<O> && BidirectionalIterator<O> && SameAs<ValueType<I>, ValueType<O>>
void reverse_copy_backward_step(I& f_i, O& l_o) {
    // Precondition: $\func{source}(f_i)$ and
    //               $\func{sink}(\property{predecessor}(l_o))$ are defined
    l_o = predecessor(l_o);
    sink(l_o) = source(f_i);
    f_i = successor(f_i);
}

void run() {}
