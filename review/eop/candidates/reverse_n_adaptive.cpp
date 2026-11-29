// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && BidirectionalIterator<B> && SameAs<ValueType<I>, ValueType<B>>
I reverse_n_adaptive(I f_i, DistanceType<I> n_i,
                     B f_b, DistanceType<I> n_b) {
    // Precondition: $\property{mutable\_counted\_range}(f_i, n_i)$
    // Precondition: $\property{mutable\_counted\_range}(f_b, n_b)$
    typedef DistanceType<I> N;
    if (n_i < N(2))
        return f_i + n_i;
    if (n_i <= n_b)
        return reverse_n_with_buffer(f_i, n_i, f_b);
    N h_i = half_nonnegative(n_i);
    N n_mod_2 = n_i - twice(h_i);
    I m_i = reverse_n_adaptive(f_i, h_i, f_b, n_b) + n_mod_2;
    I l_i = reverse_n_adaptive(m_i, h_i, f_b, n_b);
    swap_ranges_n(f_i, m_i, h_i);
    return l_i;
}

void run() {}
