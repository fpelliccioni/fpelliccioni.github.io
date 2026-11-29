// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && ForwardIterator<I>
I rotate_nontrivial(I f, I m, I l, forward_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_forward_nontrivial(f, m, l);
}

template<typename I>
    requires Mutable<I> && BidirectionalIterator<I>
I rotate_nontrivial(I f, I m, I l, bidirectional_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_bidirectional_nontrivial(f, m, l);
}

template<typename I>
    requires Mutable<I> && IndexedIterator<I>
I rotate_nontrivial(I f, I m, I l, indexed_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_indexed_nontrivial(f, m, l);
}

template<typename I>
    requires Mutable<I> && RandomAccessIterator<I>
I rotate_nontrivial(I f, I m, I l, random_access_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_random_access_nontrivial(f, m, l);
}

void run() {}
