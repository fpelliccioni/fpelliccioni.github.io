// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename N>
    requires Mutable<I0> && ForwardIterator<I0> && Mutable<I1> && ForwardIterator<I1> && SameAs<ValueType<I0>, ValueType<I1>> && Integer<N>
pair<I0, I1> swap_ranges_n(I0 f0, I1 f1, N n) {
    // Precondition: $\property{mutable\_counted\_range}(f_0, n)$
    // Precondition: $\property{mutable\_counted\_range}(f_1, n)$
    while (count_down(n)) swap_step(f0, f1);
    return pair<I0, I1>(f0, f1);
}

void run() {}
