// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires LinkedBidirectionalIterator<I>
void set_link_backward(I i, I j) {
    backward_linker<I>()(i, j);
}

void run() {}
