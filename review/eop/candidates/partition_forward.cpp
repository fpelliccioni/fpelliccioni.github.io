// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Mutable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
I partition_forward(I f, I l, P p) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l)$
    I i = count_if_not(f, l, p, f);
    I j = i;
    while (true) {
        j = find_if_not(j, l, p);
        if (j == l) return i;
        f = find_if_unguarded(f, p);
        swap_step(f, j);
    }
}

void run() {}
