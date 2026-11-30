template <Mutable I>
    requires ForwardIterator<I>
I rotate_nontrivial(I f, I m, I l, forward_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_forward_nontrivial(f, m, l);
}

template <Mutable I>
    requires BidirectionalIterator<I>
I rotate_nontrivial(I f, I m, I l, bidirectional_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_bidirectional_nontrivial(f, m, l);
}

template <Mutable I>
    requires IndexedIterator<I>
I rotate_nontrivial(I f, I m, I l, indexed_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_indexed_nontrivial(f, m, l);
}

template <Mutable I>
    requires RandomAccessIterator<I>
I rotate_nontrivial(I f, I m, I l, random_access_iterator_tag) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return rotate_random_access_nontrivial(f, m, l);
}
