template <Mutable I>
    requires IndexedIterator<I>
I rotate_indexed_nontrivial(I f, I m, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    k_rotate_from_permutation_indexed<I> p(f, m, l);
    return rotate_cycles(f, m, l, p);
}
