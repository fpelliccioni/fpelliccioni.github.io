// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && IndexedIterator<I>
void reverse_n_indexed(I f, DistanceType<I> n) {
    // Precondition: $\property{mutable\_counted\_range}(f, n)$
    DistanceType<I> i(0);
    n = predecessor(n);
    while (i < n) {
        // $n = (n_\text{original} - 1) - i$
        exchange_values(f + i, f + n);
        i = successor(i);
        n = predecessor(n);
    }
}

void run() {}
