template <LinkedBidirectionalIterator I>
void set_link_backward(I i, I j) {
    backward_linker<I>()(i, j);
}
