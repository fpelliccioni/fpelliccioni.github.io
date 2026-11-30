template <Mutable I>
    requires IndexedIterator<I>
void reverse_indexed(I f, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    reverse_n_indexed(f, l - f);
}
