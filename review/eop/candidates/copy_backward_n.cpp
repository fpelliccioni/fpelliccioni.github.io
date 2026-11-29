// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && BidirectionalIterator<I> && Writable<O> && BidirectionalIterator<O> && SameAs<ValueType<I>, ValueType<O>>
pair<I, O> copy_backward_n(I l_i, DistanceType<I> n, O l_o) {
    while (count_down(n)) copy_backward_step(l_i, l_o);
    return pair<I, O>(l_i, l_o);
}

void run() {}
