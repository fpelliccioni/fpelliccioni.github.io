// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Mutable<I> && IndexedIterator<I> && UnaryPredicate<P, ValueType<I>>
I partition_indexed(I f, I l, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    typedef DistanceType<I> N;
    N i(0);
    N j = l - f;
    while (true) {
        while (true) {
            if (i == j) return f + i;
            if (p(source(f + i))) break;
            i = successor(i);
        }
        while (true) {
            j = predecessor(j);
            if (i == j) return f + j + 1;
            if (!p(source(f + j))) break;
        }
        exchange_values(f + i, f + j);
        i = successor(i);
    }
}

void run() {}
