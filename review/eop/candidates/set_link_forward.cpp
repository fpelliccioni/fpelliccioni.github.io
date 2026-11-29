// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires LinkedForwardIterator<I>
void set_link_forward(I i, I j) {
    forward_linker<I>()(i, j);
}

void run() {}
