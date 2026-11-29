// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename S>
    requires ForwardLinker<S> && SameAs<I, IteratorType<S>>
I reverse_append(I f, I l, I h, S set_link) {
    // Precondition: $\property{bounded\_range}(f, l) \wedge h \notin [f, l)$
    linker_to_head<I, S> link_to_head(set_link);
    while (f != l) link_to_head(h, f);
    return h;
}

void run() {}
