// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && BidirectionalIterator<I> && Writable<O> && BidirectionalIterator<O> && SameAs<ValueType<I>, ValueType<O>>
void copy_backward_step(I& l_i, O& l_o) {
    // Precondition: $\func{source}(\property{predecessor}(l_i))$ and
    //               $\func{sink}(\property{predecessor}(l_o))$
    //               are defined
    l_i = predecessor(l_i);
    l_o = predecessor(l_o);
    sink(l_o) = source(l_i);
}

void run() {}
