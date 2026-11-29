// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename N>
    requires Mutable<I0> && BidirectionalIterator<I0> && Mutable<I1> && ForwardIterator<I1> && SameAs<ValueType<I0>, ValueType<I1>> && Integer<N>
pair<I0, I1> reverse_swap_ranges_n(I0 l0, I1 f1, N n) {
    // Precondition: $\property{mutable\_counted\_range}(l_0-n, n)$
    // Precondition: $\property{mutable\_counted\_range}(f_1, n)$
    while (count_down(n)) reverse_swap_step(l0, f1);
    return pair<I0, I1>(l0, f1);
}

void run() {}
