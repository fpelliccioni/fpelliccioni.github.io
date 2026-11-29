// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Mutable<I> && BidirectionalIterator<I> && UnaryPredicate<P, ValueType<I>>
I partition_bidirectional(I f, I l, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    while (true) {
        f = find_if(f, l, p);
        l = find_backward_if_not(f, l, p);
        if (f == l) return f;
        reverse_swap_step(l, f);
    }
}

void run() {}
