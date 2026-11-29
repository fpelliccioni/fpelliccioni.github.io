// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B>
    requires Mutable<I> && BidirectionalIterator<I> && Mutable<B> && ForwardIterator<B>
I rotate_with_buffer_backward_nontrivial(I f, I m, I l, B f_b) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    // Precondition: $\property{mutable\_counted\_range}(f_b, l-f)$
    B l_b = copy(m, l, f_b);
    copy_backward(f, m, l);
    return copy(f_b, l_b, f);
}

void run() {}
