// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1>
    requires Mutable<I0> && BidirectionalIterator<I0> && Mutable<I1> && ForwardIterator<I1> && SameAs<ValueType<I0>, ValueType<I1>>
pair<I0, I1>reverse_swap_ranges_bounded(I0 f0, I0 l0,
                                        I1 f1, I1 l1) {
    // Precondition: $\property{mutable\_bounded\_range}(f_0, l_0)$
    // Precondition:  $\property{mutable\_bounded\_range}(f_1, l_1)$
    while (f0 != l0 && f1 != l1)
        reverse_swap_step(l0, f1);
    return pair<I0, I1>(l0, f1);
}

void run() {}
