// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename O, typename R>
    requires Readable<I0> && BidirectionalIterator<I0> && Readable<I1> && BidirectionalIterator<I1> && Writable<O> && BidirectionalIterator<O> && BinaryPredicate<R> && SameAs<ValueType<I0>, ValueType<O>> && SameAs<ValueType<I1>, ValueType<O>> && SameAs<I0, InputType<R, 1>> && SameAs<I1, InputType<R, 0>>
O combine_copy_backward(I0 f_i0, I0 l_i0, I1 f_i1, I1 l_i1,
                        O l_o, R r) {
    // Precondition: see section 9.3 of Elements of Programming
    while (f_i0 != l_i0 && f_i1 != l_i1) {
        if (r(predecessor(l_i1), predecessor(l_i0)))
            copy_backward_step(l_i0, l_o);
        else
            copy_backward_step(l_i1, l_o);
    }
    return copy_backward(f_i0, l_i0,
                         copy_backward(f_i1, l_i1, l_o));
}

void run() {}
