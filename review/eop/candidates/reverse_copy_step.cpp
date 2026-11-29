// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && BidirectionalIterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>>
void reverse_copy_step(I& l_i, O& f_o) {
    // Precondition: $\func{source}(\func{predecessor}(l_i))$ and
    //               $\func{sink}(f_o)$ are defined
    l_i = predecessor(l_i);
    sink(f_o) = source(l_i);
    f_o = successor(f_o);
}

void run() {}
