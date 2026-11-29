// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && BidirectionalIterator<I>
void reverse_bidirectional(I f, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    while (true) {
        if (f == l) return;
        l = predecessor(l);
        if (f == l) return;
        exchange_values(f, l);
        f = successor(f);
    }
}

void run() {}
